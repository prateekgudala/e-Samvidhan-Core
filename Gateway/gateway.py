from fastapi import FastAPI, Header, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import requests

app = FastAPI(title="E-Samvidhan API Gateway", version="1.0.0")

# Enable CORS so our React frontend can talk to the gateway without issues
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# The destination URL where your Spring Boot backend engine is idling on port 8002
SPRING_BOOT_URL = "http://localhost:8002/api/reports"

@app.get("/gateway/reports")
def forward_get_reports(x_user_role: str = Header(default="USER")):
    """Intercepts frontend GET requests and proxies them down to Spring Boot"""
    print(f"📡 GATEWAY INTERCEPTED GET: Forwarding with role header -> {x_user_role}")
    
    try:
        headers = {"X-User-Role": x_user_role}
        response = requests.get(SPRING_BOOT_URL, headers=headers)
        return response.json()
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=503, detail="Backend Spring Boot service is offline!")

@app.post("/gateway/reports")
async def forward_post_report(request: Request, x_user_role: str = Header(default="USER")):
    """Intercepts frontend POST payloads and proxies them down to Spring Boot"""
    print(f"📡 GATEWAY INTERCEPTED POST: Forwarding with role header -> {x_user_role}")
    
    body = await request.json()
    try:
        headers = {"X-User-Role": x_user_role}
        response = requests.post(SPRING_BOOT_URL, json=body, headers=headers)
        
        # If Spring Boot rejected it with 403 Forbidden, bubble that up to the user!
        if response.status_code == 403:
            return {"status": "BLOCKED BY BACKEND RBAC", "message": response.text}
            
        return response.json()
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=503, detail="Backend Spring Boot service is offline!")

@app.get("/gateway/reports/download")
def forward_download_report(x_user_role: str = Header(default="USER")):
    """Intercepts PDF generation requests and pipes the raw binary output back up"""
    print(f"📡 GATEWAY INTERCEPTED DOWNLOAD: Validating clearance role -> {x_user_role}")
    
    try:
        headers = {"X-User-Role": x_user_role}
        # Hit the dedicated download path on our Java API layer
        response = requests.get(f"{SPRING_BOOT_URL}/download", headers=headers)
        
        # Bubble up explicit 403 blocks if a standard USER attempts a bypass
        if response.status_code == 403:
            return JSONResponse(
                status_code=403, 
                content={"status": "BLOCKED BY BACKEND RBAC", "message": "Access Denied"}
            )
            
        # Return the pure binary document file format directly to the web client
        return Response(content=response.content, media_type="application/pdf")
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=503, detail="Backend Spring Boot service is offline!")