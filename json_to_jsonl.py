#!/usr/bin/env python3
"""
Advanced JSON Fixer - Handles JSON arrays, braces, commas, and syntax errors
Converts any JSON format to proper JSON Lines (.jsonl)
"""

import json
import re
import os
from pathlib import Path

class JSONFixer:
    def __init__(self, verbose=True):
        self.verbose = verbose
        self.fixes_applied = []
    
    def log(self, message, level="INFO"):
        if self.verbose:
            print(f"  {level}: {message}")
    
    def balance_braces(self, content):
        """Fix missing or exceeding braces/brackets"""
        
        original_content = content
        brace_balance = 0
        bracket_balance = 0
        fixed_chars = []
        inserted_braces = []
        
        i = 0
        in_string = False
        escape_next = False
        
        while i < len(content):
            char = content[i]
            
            if escape_next:
                escape_next = False
                fixed_chars.append(char)
                i += 1
                continue
                
            if char == '\\' and not escape_next:
                escape_next = True
                fixed_chars.append(char)
                i += 1
                continue
                
            if char == '"' and not escape_next:
                in_string = not in_string
                fixed_chars.append(char)
                i += 1
                continue
            
            if not in_string:
                if char == '{':
                    brace_balance += 1
                elif char == '}':
                    brace_balance -= 1
                elif char == '[':
                    bracket_balance += 1
                elif char == ']':
                    bracket_balance -= 1
            
            fixed_chars.append(char)
            i += 1
        
        # Fix missing closing braces
        while brace_balance > 0:
            fixed_chars.append('}')
            inserted_braces.append('}')
            brace_balance -= 1
            self.log(f"Added missing closing brace }}", "FIX")
        
        # Fix missing closing brackets
        while bracket_balance > 0:
            fixed_chars.append(']')
            inserted_braces.append(']')
            bracket_balance -= 1
            self.log(f"Added missing closing bracket ]", "FIX")
        
        # Fix exceeding braces (remove extra closing braces at the end)
        if brace_balance < 0:
            extra = abs(brace_balance)
            temp = ''.join(fixed_chars)
            removed = 0
            while temp.endswith('}') and removed < extra:
                temp = temp[:-1]
                removed += 1
            fixed_chars = list(temp)
            self.log(f"Removed {removed} extra closing braces }}", "FIX")
        
        if bracket_balance < 0:
            extra = abs(bracket_balance)
            temp = ''.join(fixed_chars)
            removed = 0
            while temp.endswith(']') and removed < extra:
                temp = temp[:-1]
                removed += 1
            fixed_chars = list(temp)
            self.log(f"Removed {removed} extra closing brackets ]", "FIX")
        
        result = ''.join(fixed_chars)
        if result != original_content:
            self.log(f"Balanced braces: {len(inserted_braces)} added", "FIX")
        
        return result
    
    def fix_commas(self, content):
        """Fix missing or extra commas"""
        
        original_content = content
        fixed = []
        i = 0
        in_string = False
        escape_next = False
        
        while i < len(content):
            char = content[i]
            
            if escape_next:
                escape_next = False
                fixed.append(char)
                i += 1
                continue
                
            if char == '\\' and not escape_next:
                escape_next = True
                fixed.append(char)
                i += 1
                continue
                
            if char == '"' and not escape_next:
                in_string = not in_string
                fixed.append(char)
                i += 1
                continue
            
            if not in_string:
                # Remove trailing commas before closing braces/brackets
                if char == ',' and i + 1 < len(content):
                    next_char = content[i + 1]
                    if next_char in ['}', ']']:
                        self.log("Removed trailing comma", "FIX")
                        i += 1
                        continue
                
                # Add missing comma between objects in array
                if char == '}' and i + 1 < len(content):
                    next_char = content[i + 1]
                    if next_char == '{':
                        fixed.append('}')
                        fixed.append(',')
                        fixed.append('\n')
                        self.log("Added missing comma between objects", "FIX")
                        i += 1
                        continue
            
            fixed.append(char)
            i += 1
        
        result = ''.join(fixed)
        if result != original_content:
            self.log("Fixed comma issues", "FIX")
        
        return result
    
    def fix_json_syntax(self, content):
        """Fix common JSON syntax errors"""
        
        # Fix keys without quotes
        content = re.sub(r'([{,])\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:', r'\1"\2":', content)
        
        # Fix single-quoted strings
        content = re.sub(r":\s*'([^']*)'", r': "\1"', content)
        content = re.sub(r"{\s*'([^']*)'", r'{"\1"', content)
        
        # Fix Python literals
        content = re.sub(r':\s*True\b', ': true', content)
        content = re.sub(r':\s*False\b', ': false', content)
        content = re.sub(r':\s*None\b', ': null', content)
        
        # Remove BOM
        if content.startswith('\ufeff'):
            content = content[1:]
        
        return content
    
    def extract_json_objects(self, content):
        """Extract JSON objects - handles JSON arrays and individual objects"""
        
        objects = []
        
        # First, try to parse as JSON array
        try:
            # Try to fix and parse the entire content
            fixed_content = self.fix_json_syntax(content)
            fixed_content = self.fix_commas(fixed_content)
            fixed_content = self.balance_braces(fixed_content)
            
            data = json.loads(fixed_content)
            
            # If it's a list/array, extract each item
            if isinstance(data, list):
                self.log(f"Detected JSON array with {len(data)} items", "INFO")
                for item in data:
                    objects.append(json.dumps(item, ensure_ascii=False))
                return objects
            else:
                # Single object
                objects.append(json.dumps(data, ensure_ascii=False))
                return objects
        except:
            pass
        
        # Fallback: Extract using brace counting
        brace_count = 0
        bracket_count = 0
        start_pos = None
        in_string = False
        escape_next = False
        
        for i, char in enumerate(content):
            if escape_next:
                escape_next = False
                continue
            if char == '\\':
                escape_next = True
                continue
            if char == '"' and not escape_next:
                in_string = not in_string
                continue
            
            if not in_string:
                if char == '{':
                    if brace_count == 0 and bracket_count == 0:
                        start_pos = i
                    brace_count += 1
                elif char == '}':
                    brace_count -= 1
                    if brace_count == 0 and start_pos is not None:
                        obj_str = content[start_pos:i+1]
                        objects.append(obj_str)
                        start_pos = None
                elif char == '[':
                    bracket_count += 1
                elif char == ']':
                    bracket_count -= 1
        
        self.log(f"Extracted {len(objects)} JSON objects", "INFO")
        return objects
    
    def try_parse_json(self, json_str):
        """Try to parse JSON with multiple strategies"""
        
        # Strategy 1: Direct parse
        try:
            return json.loads(json_str)
        except json.JSONDecodeError:
            pass
        
        # Strategy 2: Apply all fixes
        try:
            fixed = self.fix_json_syntax(json_str)
            fixed = self.fix_commas(fixed)
            fixed = self.balance_braces(fixed)
            return json.loads(fixed)
        except json.JSONDecodeError:
            pass
        
        # Strategy 3: Use ast.literal_eval
        try:
            import ast
            py_str = self.fix_json_syntax(json_str)
            py_str = py_str.replace('null', 'None')
            py_str = py_str.replace('true', 'True')
            py_str = py_str.replace('false', 'False')
            result = ast.literal_eval(py_str)
            return result
        except:
            pass
        
        return None
    
    def convert_to_jsonl(self, input_file, output_file=None):
        """Main conversion function"""
        
        input_path = Path(input_file)
        
        if not input_path.exists():
            print(f"❌ Error: File not found - {input_file}")
            return 0
        
        if output_file is None:
            output_file = input_path.stem + '_fixed.jsonl'
        
        print(f"\n📁 Input file: {input_file}")
        
        # Read file
        with open(input_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        print(f"   File size: {len(content):,} characters")
        
        # Apply global fixes to entire content
        print("\n🔧 Applying fixes...")
        
        # Extract JSON objects (handles arrays automatically)
        json_strings = self.extract_json_objects(content)
        
        # Parse each object
        objects = []
        failed = []
        
        print(f"\n📦 Processing {len(json_strings)} objects...")
        
        for i, json_str in enumerate(json_strings, 1):
            obj = self.try_parse_json(json_str)
            if obj is not None:
                objects.append(obj)
                if i % 100 == 0:
                    print(f"   Processed {i} objects...")
            else:
                failed.append(i)
                if len(failed) <= 5:
                    preview = json_str[:100] + '...' if len(json_str) > 100 else json_str
                    self.log(f"Failed to parse object {i}: {preview}", "WARN")
        
        print(f"\n✅ Successfully parsed: {len(objects)} objects")
        if failed:
            print(f"⚠ Failed to parse: {len(failed)} objects")
        
        # Write to JSONL file
        with open(output_file, 'w', encoding='utf-8') as f:
            for obj in objects:
                f.write(json.dumps(obj, ensure_ascii=False) + '\n')
        
        print(f"\n💾 Output file: {output_file}")
        print(f"   Total objects written: {len(objects)}")
        
        return len(objects)

def main():
    """Main function with command-line interface"""
    
    import argparse
    
    parser = argparse.ArgumentParser(description='Advanced JSON fixer - handles JSON arrays, braces, commas, and syntax errors')
    parser.add_argument('input', help='Input JSON file path')
    parser.add_argument('-o', '--output', help='Output JSONL file path (optional)')
    parser.add_argument('-v', '--verbose', action='store_true', default=True, help='Show verbose output')
    
    args = parser.parse_args()
    
    print("=" * 60)
    print("🔧 ADVANCED JSON FIXER")
    print("   Handles JSON arrays, missing/exceeding braces, commas")
    print("=" * 60)
    
    fixer = JSONFixer(verbose=args.verbose)
    count = fixer.convert_to_jsonl(args.input, args.output)
    
    print("\n" + "=" * 60)
    print(f"✅ Conversion complete! {count} objects processed.")
    print("=" * 60)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠ Interrupted by user")
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()