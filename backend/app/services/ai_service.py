import json
import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise RuntimeError("OPENAI_API_KEY is missing from environment")

client = OpenAI(api_key=api_key)


def evaluate_answer_with_ai(question: str, answer: str) -> dict:
    prompt = f"""
You are an interview evaluator.

Question:
{question}

Candidate Answer:
{answer}

Evaluate the answer and return ONLY valid JSON with this exact structure:
{{
  "relevance_score": 0,
  "clarity_score": 0,
  "completeness_score": 0,
  "strengths": "",
  "weaknesses": "",
  "improved_answer": ""
}}

Rules:
- Scores must be integers from 0 to 10
- Return JSON only
- No markdown
- No explanation outside JSON
"""

    try:
        response = client.responses.create(
            model="gpt-4.1-mini",
            input=prompt,
        )

        text_output = response.output_text.strip()
        print("AI raw output:", text_output)

        return json.loads(text_output)

    except Exception as e:
        print("AI evaluation error:", repr(e))
        raise