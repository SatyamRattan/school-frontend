import psycopg2
import os

try:
    conn = psycopg2.connect(
        dbname='sunrise_db',
        user='postgres',
        password='satyam',
        host='localhost',
        port=5432
    )
    conn.autocommit = True
    cur = conn.cursor()
    
    tables = ['academics_exam', 'academics_examresult']
    for table in tables:
        try:
            cur.execute(f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS school_id integer;")
            print(f"✅ Added school_id to {table}")
        except Exception as e:
            print(f"❌ Failed to alter {table}: {e}")
            
    cur.close()
    conn.close()
except Exception as e:
    print(f"Connection failed: {e}")
