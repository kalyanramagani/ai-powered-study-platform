from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
import edge_tts

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SpeechRequest(BaseModel):
    text: str


@app.get("/")
def home():
    return {
        "message": "StudyFlow backend is running!"
    }


@app.post("/generate-speech")
async def generate_speech(request: SpeechRequest):

    communicate = edge_tts.Communicate(
        request.text,
        "en-US-AriaNeural"
    )

    audio_data = bytearray()

    async for chunk in communicate.stream():

        if chunk["type"] == "audio":
            audio_data.extend(chunk["data"])

    return Response(
        content=bytes(audio_data),
        media_type="audio/mpeg"
    )