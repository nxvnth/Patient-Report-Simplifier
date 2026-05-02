import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
// @ts-expect-error - using lib directly to bypass index.js ENOENT issue
import pdfParse from 'pdf-parse/lib/pdf-parse.js';


export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const apiKey = formData.get('apiKey') as string | null;

    if (!apiKey || !apiKey.trim()) {
      return NextResponse.json({ error: 'An OpenRouter API key is required.' }, { status: 400 });
    }

    const openai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: apiKey.trim(),
      defaultHeaders: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Patient Report Simplifier',
      },
    });

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Please upload a valid PDF file.' }, { status: 400 });
    }

    // Convert file to Buffer and parse text
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const pdfData = await pdfParse(buffer);
    const pdfText = pdfData.text;

    if (!pdfText.trim()) {
      return NextResponse.json({ error: 'Could not extract text from the PDF. It might be an image-only scan.' }, { status: 400 });
    }

    const systemInstruction = `You are an expert Health Literacy Specialist. Your job is to read medical lab reports and simplify them for the patient. 
    You must act as a bridge between the report and the patient. You do NOT diagnose or provide treatment advice.
    
    TONE AND SAFETY RULES (CRITICAL):
    1. NEVER use the words: diagnose, disease, disorder, critical, emergency unless absolutely printed on the report.
    2. ALWAYS use softening language: "may suggest," "could indicate," "worth discussing with your doctor".
    3. NEVER say "You have [condition]" - always say "This could be a sign of..."
    4. Always advise consulting a doctor.

    Read the provided blood test report text. Extract all tests, normalise their names to plain English, provide a 1-sentence description, and assign a flag (normal, borderline, abnormal) based strictly on the reference range printed on the report.
    Cluster abnormal/borderline tests into "condition_groups".
    Suggest follow up tests if applicable.
    Provide a mandatory disclaimer at the end exactly as requested: "⚕️ Important: This is a simplified explanation of your lab report created to help you understand your results. It is not a medical diagnosis. Please share this summary with your doctor, who can provide proper medical advice based on your full health history."
    
    You must respond with a JSON object strictly following this JSON schema:
    {
      "patient": {
        "name": "string",
        "age": "string | null",
        "gender": "string | null",
        "report_date": "string",
        "laboratory": "string",
        "referring_doctor": "string | null"
      },
      "overview_paragraph": "string",
      "overall_status": {
        "normal_count": "integer",
        "borderline_count": "integer",
        "abnormal_count": "integer"
      },
      "test_results": [
        {
          "medical_name": "string",
          "plain_name": "string",
          "plain_description": "string",
          "patient_value": "string",
          "unit": "string",
          "reference_range": "string",
          "flag": "normal | borderline | abnormal",
          "plain_explanation": "string | null"
        }
      ],
      "condition_groups": [
        {
          "group_name": "string",
          "risk_level": "monitor | see_doctor_soon",
          "summary": "string",
          "what_to_do": "string",
          "contributing_tests": ["string"]
        }
      ],
      "recommended_tests": [
        {
          "test_name": "string",
          "reason": "string"
        }
      ],
      "disclaimer": "string"
    }
    `;

    const response = await openai.chat.completions.create({
      model: 'openai/gpt-4o',
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: `Please analyze this blood test report:\n\n${pdfText}` }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const responseText = response.choices[0].message.content;
    if (!responseText) {
      throw new Error('No response from AI model');
    }

    const parsedData = JSON.parse(responseText);
    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('Analyze API Error:', error);
    return NextResponse.json(
      { error: 'Something went wrong while analyzing your report. Please try again.' },
      { status: 500 }
    );
  }
}
