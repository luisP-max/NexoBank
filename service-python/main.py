import os 
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="NexoBank Analytics Service", version="1.0.0")

# siguiendo los requisitos para el frontend
app.add_middleware( CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"],)

def get_db_connection():
    try:
        return psycopg2.connect(
            host=os.getenv("DB_HOST", "localhost"),
            port=os.getenv("DB_PORT", "5433"),
            user=os.getenv("DB_USERNAME", "Luis"),
            password=os.getenv("DB_PASSWORD", "luis123"),
            dbname=os.getenv("DB_DATABASE", "nexobank"),
            cursor_factory=RealDictCursor
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"database connection error: {str(e)}")

@app.get("/")
def health_check():
    return {"service": "Nexobank Python Analytics", "status": "Active", "currency": "COP"}

@app.get("/analytics/summary")
def get_financial_summary():
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        #total balanceado en COP
        cur.execute("SELECT tipo_cuenta, saldo, limite_sobregiro FROM cuentas;")
        accounts = cur.fetchall()
        total_balance_cop = sum(float(acc["saldo"]) for acc in accounts)

        #totales agrupados por tipos de transaccion
        cur.execute("""
            SELECT tipo, COUNT(*) as count, COALESCE(SUM(monto), 0) as total_cop
            FROM transacciones
            GROUP BY tipo;
        """)
        transactions_by_type = cur.fetchall()

        return {
            "currency": "COP",
            "total_balance_cop": total_balance_cop,
            "active_account": len(accounts),
            "transactions_breakdown": transactions_by_type
        }
    finally:
        cur.close()
        conn.close()

@app.get("/analytics/alerts")
def detect_high_transactions(threshold_cop: float = 400000.0):
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute ("""
            SELECT id, tipo, monto, descripcion, fecha
            FROM transacciones
            WHERE monto >= %s
            ORDER BY fecha DESC;
        """, (threshold_cop,))
        alerts = cur.fetchall()

        return {
            "evaluated_threshold_cop": threshold_cop,
            "alerts_found": len(alerts),
            "details": alerts
        }
    finally:
        cur.close()
        conn.close()


# recuerda si salen las letras amarillas arriba es porque el ".vscode" no esta integrado en la carpeta NexoBanck 
# tambien si lo intalas recuerda donde lo ubicas y le recargas el vscode si sigue el error