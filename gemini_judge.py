
import json
import os
import logging
from google import genai
from google.genai import types


CATEGORIES = [
    "Sincronización musical",
    "Transiciones y fluidez",
    "Efectos y técnicas",
    "Creatividad y originalidad",
    "Colorimetría y estética",
    "Calidad visual",
    "Impacto visual",
    "Dificultad técnica",
]


def judge_videos(video_a_path, video_b_path, name_a, name_b):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("Falta configurar GEMINI_API_KEY en Railway.")

    client = genai.Client(api_key=api_key)
    uploaded = []

    try:
        file_a = client.files.upload(file=video_a_path)
        uploaded.append(file_a)
        file_b = client.files.upload(file=video_b_path)
        uploaded.append(file_b)

        prompt = f"""
Actuás como jurado profesional e IMPARCIAL de un torneo de edición de videos.

Vas a comparar dos ediciones audiovisuales:
EDICIÓN A: {name_a}
EDICIÓN B: {name_b}

Analizá los DOS videos completos, incluyendo imagen, movimiento y audio.
No inventes observaciones. Si no podés analizar correctamente alguno,
informá un error y no declares ganador.

CATEGORÍAS:
{json.dumps(CATEGORIES, ensure_ascii=False)}

REGLAS OBLIGATORIAS:
- Hay exactamente 8 categorías.
- Cada categoría otorga exactamente 1 punto a A o a B.
- No existen empates por categoría.
- Elegí al mejor en cada categoría según lo que realmente se observa.
- No favorezcas a ningún creador por su nombre o popularidad.
- No premies efectos excesivos si perjudican el resultado.
- Evaluá sincronización con la música, fluidez, creatividad,
  estética, calidad e impacto de forma consistente.
- Justificá cada decisión con detalles concretos de los videos.
- No inventes técnicas, efectos ni elementos que no puedas observar.

Devolvé SOLAMENTE JSON válido con esta estructura:
{{
  "success": true,
  "categories": [
    {{
      "name": "Sincronización musical",
      "winner": "A",
      "reason": "Explicación concreta"
    }}
  ],
  "score_a": 0,
  "score_b": 0,
  "overall_reason": "Resumen comparativo"
}}

Incluí las 8 categorías en el orden indicado.
El puntaje debe coincidir exactamente con las categorías.
"""

       
      
        models_to_try = [
            "gemini-3.8-flash",
            "gemini-3.5-flash-lite",
            "gemini-3.5-flash",
        ]

        response = None

        for model_name in models_to_try:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=[
                        types.Part.from_uri(file_uri=file_a.uri, mime_type=file_a.mime_type),
                        types.Part.from_uri(file_uri=file_b.uri, mime_type=file_b.mime_type),
                        prompt,
                    ],
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.2,
                    ),
                )

                logging.info("Evaluación completada con %s", model_name)
                break

            except Exception as error:
                error_text = str(error).upper()

                if "503" in error_text or "UNAVAILABLE" in error_text:
                    logging.warning(
                        "Modelo %s saturado. Probando el siguiente.",
                        model_name,
                    )
                    continue

                raise

        if response is None:
            raise RuntimeError(
                "Google no pudo responder con ninguno de los tres modelos. Probá más tarde."
            )


        result = json.loads(response.text)

        if (
            not isinstance(result, dict)
            or len(result.get("categories", [])) != 8
            or result.get("score_a", 0) + result.get("score_b", 0) != 8
            or any(
                item.get("winner") not in ("A", "B")
                for item in result.get("categories", [])
            )
        ):
            raise RuntimeError("Gemini devolvió un resultado incompleto o inválido.")

        return result

    except Exception:
        logging.exception("Falló el análisis de los videos con Gemini.")
        raise

    finally:
        for uploaded_file in uploaded:
            try:
                client.files.delete(name=uploaded_file.name)
            except Exception:
                logging.warning("No se pudo borrar un archivo temporal de Gemini.")
