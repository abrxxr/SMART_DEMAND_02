import pandas as pd
import numpy as np
import os
from datetime import datetime, timedelta

def generate_synthetic_data(num_days=365*2):
    """
    Generates realistic retail synthetic sales data.
    Simulates past 2 years of data for training.
    """
    np.random.seed(42)
    start_date = datetime.now() - timedelta(days=num_days)
    dates = [start_date + timedelta(days=i) for i in range(num_days)]
    
    products = ['Wireless_Earbuds', 'Smart_Watch', 'Gaming_Mouse']
    data = []
    
    for date in dates:
        day_of_week = date.weekday()
        # Weekend multiplier (Sat=5, Sun=6)
        weekend_boost = 1.4 if day_of_week >= 5 else 1.0
        
        for product in products:
            if product == 'Wireless_Earbuds':
                base_sales = np.random.randint(40, 80)
            elif product == 'Smart_Watch':
                base_sales = np.random.randint(15, 35)
            else:
                base_sales = np.random.randint(25, 60)
            
            # Add some trend and seasonality
            month = date.month
            seasonality_boost = 1.5 if month in [11, 12] else (1.2 if month in [6, 7] else 1.0)
            
            # Calculate final demand
            demand = int(base_sales * weekend_boost * seasonality_boost * np.random.uniform(0.85, 1.15))
            
            # Stock levels (sometimes understocked or overstocked)
            # Simulating human error in manual stocking
            stock_level = int(demand * np.random.uniform(0.7, 1.6))
            
            data.append({
                'date': date.strftime('%Y-%m-%d'),
                'product_id': product,
                'demand': demand,
                'stock_level': stock_level,
                'day_of_week': day_of_week,
                'is_weekend': 1 if day_of_week >= 5 else 0,
                'month': month
            })
            
    df = pd.DataFrame(data)
    os.makedirs(os.path.dirname(os.path.abspath(__file__)), exist_ok=True)
    data_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
    os.makedirs(data_dir, exist_ok=True)
    
    csv_path = os.path.join(data_dir, 'historical_sales.csv')
    df.to_csv(csv_path, index=False)
    print(f"Generated {len(df)} records in {csv_path}")
    return df

if __name__ == "__main__":
    generate_synthetic_data()
