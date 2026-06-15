from fastapi import FastAPI, Header, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import requests
from typing import Optional

app = FastAPI(title="E-Samvidhan API Gateway", version="1.0.0")

# 🛡️ CORS FIREWALL
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SPRING_BOOT_BASE_URL = "http://localhost:8002"

@app.get("/gateway/reports")
def forward_get_reports(
    x_user_role: str = Header(default="USER"),
    authorization: Optional[str] = Header(default=None)
):
    try:
        headers = {"X-User-Role": x_user_role}
        if authorization:
            headers["Authorization"] = authorization
            
        response = requests.get(f"{SPRING_BOOT_BASE_URL}/gateway/reports", headers=headers)
        if response.status_code != 200:
            return JSONResponse(status_code=response.status_code, content={"error": "Backend rejected request"})
        return response.json()
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=503, detail="Backend Spring Boot service is offline!")

@app.post("/gateway/reports")
async def forward_create_report(
    request: Request, 
    x_user_role: str = Header(default="USER"),
    authorization: Optional[str] = Header(default=None)
):
    try:
        headers = {"X-User-Role": x_user_role}
        if authorization:
            headers["Authorization"] = authorization
            
        body = await request.json()
        response = requests.post(f"{SPRING_BOOT_BASE_URL}/gateway/reports", headers=headers, json=body)
        
        if response.status_code not in [200, 201]:
            return JSONResponse(status_code=response.status_code, content={"error": "Backend rejected write request"})
        return response.json()
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=503, detail="Backend Spring Boot service is offline!")

@app.delete("/gateway/reports/{report_id}")
def forward_delete_report(
    report_id: int, 
    x_user_role: str = Header(default="USER"),
    authorization: Optional[str] = Header(default=None)
):
    try:
        headers = {"X-User-Role": x_user_role}
        if authorization:
            headers["Authorization"] = authorization
            
        response = requests.delete(f"{SPRING_BOOT_BASE_URL}/gateway/reports/{report_id}", headers=headers)
        return Response(content=response.content, status_code=response.status_code, media_type="application/json")
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=503, detail="Backend Spring Boot service is offline!")
        # ==========================================
# 🟢 NODE.JS MICROSERVICE ROUTING (FEEDBACK)
# ==========================================
NODE_JS_BASE_URL = "http://localhost:3000"

@app.get("/gateway/feedback")
def forward_get_feedback():
    print("📡 GATEWAY: Routing GET request to Node.js Microservice")
    try:
        response = requests.get(f"{NODE_JS_BASE_URL}/api/feedback")
        return response.json()
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=503, detail="Node.js Feedback service is offline!")

@app.post("/gateway/feedback")
async def forward_create_feedback(request: Request):
    print("📡 GATEWAY: Routing POST request to Node.js Microservice")
    try:
        body = await request.json()
        response = requests.post(f"{NODE_JS_BASE_URL}/api/feedback", json=body)
        return response.json()
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=503, detail="Node.js Feedback service is offline!")