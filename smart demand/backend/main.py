from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from model import DemandPredictor
import pandas as pd
from datetime import datetime

app = FastAPI(title="SmartDemand AI API")

# Essential for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize and pre-train the model in memory
predictor = DemandPredictor()
try:
    predictor.train()
except Exception as e:
    print(f"Warning: Could not train predictor on startup: {e}")

class PredictionRequest(BaseModel):
    product_id: str
    target_date: str

@app.get("/")
def read_root():
    return {"status": "online", "system": "SmartDemand Edge API"}

@app.post("/api/predict")
def get_prediction(req: PredictionRequest):
    try:
        result = predictor.predict(req.product_id, req.target_date)
        return {
            "status": "success",
            "date": req.target_date,
            "product": req.product_id,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/historical/{product_id}")
def get_historical(product_id: str, days: int = 14):
    """Returns historical data to render graphs"""
    try:
        predictor.load_data()
        df = predictor.df
        prod_data = df[df['product_id'] == product_id].tail(days)
        
        history = []
        for _, row in prod_data.iterrows():
            history.append({
                "date": row['date'],
                "demand": int(row['demand']),
                "stock_level": int(row['stock_level'])
            })
        return {"status": "success", "history": history}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/products")
def get_products():
    """Returns list of supported products"""
    try:
        predictor.load_data()
        products = list(predictor.df['product_id'].unique())
        return {"status": "success", "products": products}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # entry point for local execution
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
