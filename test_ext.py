import psycopg2
conn = psycopg2.connect(
    host="localhost",
    port=5432,
    database="healthdb",
    user="healthuser",
    password="healthpassword"
)
conn.autocommit = True
cur = conn.cursor()
cur.execute("CREATE EXTENSION IF NOT EXISTS vector;")
print("Extension created successfully.")
cur.close()
conn.close()