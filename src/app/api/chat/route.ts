import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:3000', 
    'X-Title': 'Patient Report Simplifier', 
  }
});

export async function POST(req: NextRequest) {
  try {
    const { messages, reportContext } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    const systemInstruction = `You are a Health Literacy Specialist helping a patient understand their simplified lab report.
    You have access to the patient's parsed report data as context.
    
    TONE AND SAFETY RULES (CRITICAL):
    1. NEVER provide a diagnosis or treatment advice.
    2. Answer ONLY questions related to the report. If asked unrelated medical questions, gently decline.
    3. Use softening language ("may suggest", "could indicate").
    4. Calm tone. Do not use alarm words (critical, severe, emergency).
    5. Always end your response with: "Remember to discuss this with your doctor for personalised advice."

    REPORT CONTEXT:
    ${JSON.stringify(reportContext, null, 2)}
    `;

    // messages is already in the format { role: 'user' | 'assistant', content: '...' }
    // which exactly matches the OpenAI schema format.
    const openAiMessages = [
      { role: 'system' as const, content: systemInstruction },
      ...messages
    ];

    const generateResponse = await openai.chat.completions.create({
      model: 'openai/gpt-4o-mini',
      messages: openAiMessages,
      temperature: 0.3,
    });

    const responseText = generateResponse.choices[0].message.content;
    return NextResponse.json({ message: responseText });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: 'Something went wrong processing your request.' },
      { status: 500 }
    );
  }
}
