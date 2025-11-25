from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import shutil
import pandas as pd

app = FastAPI()

origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

data = {}

@app.post("/uploadfile/")
async def create_upload_file(file: UploadFile):
    filepath = f"backend/uploads/{file.filename}"
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    data[file.filename] = pd.read_csv(filepath)

    return {"filename": file.filename}

@app.get("/summary/{filename}")
def get_summary(filename: str):
    df = data.get(filename)
    if df is None:
        return {"error": "File not found"}

    summary = df.describe().to_dict()
    return summary

from pydantic import BaseModel

class ChartRequest(BaseModel):
    filename: str
    x_column: str
    y_column: str

@app.get("/columns/{filename}")
def get_columns(filename: str):
    df = data.get(filename)
    if df is None:
        return {"error": "File not found"}

    columns = df.dtypes.apply(lambda x: x.name).to_dict()
    return columns

@app.post("/chart-data")
def get_chart_data(request: ChartRequest):
    df = data.get(request.filename)
    if df is None:
        return {"error": "File not found"}

    chart_data = df[[request.x_column, request.y_column]].to_dict(orient="records")
    return chart_data

@app.get("/")
def read_root():
    return {"Hello": "World"}
