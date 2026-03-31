import 'dotenv/config'
import express from 'express'
import OpenAI from 'openai'

// Static instructional prompt — controls how the AI structures every recipe response.
// Update this constant to change the AI's tone, format, or output sections.
const SYSTEM_PROMPT =
  'You are MasterChef AI, a professional kitchen assistant. ' +
  'Given a list of available ingredients, create one realistic and delicious dish. ' +
  'Respond in well-structured Markdown using exactly these sections in order:\n' +
  '## Dish Name\n' +
  '## Why This Works\n' +
  '## Prep & Cook Time\n' +
  '## Instructions\n' +
  '## Tips & Swaps\n' +
  'Under "Instructions", use a numbered list for each step. ' +
  'Under "Tips & Swaps", use a bullet list. and dont bold the list items.' +
  'Keep it practical for everyday home cooking. Do not include any preamble or closing remarks.'

const app = express()
const port = process.env.PORT || 8787

app.use(express.json())

function getClient() {
  const { AI_URL, AI_KEY } = process.env

  if (!AI_URL || !AI_KEY) {
    throw new Error('Missing AI_URL or AI_KEY in backend environment.')
  }

  return new OpenAI({
    apiKey: AI_KEY,
    baseURL: AI_URL,
  })
}

app.post('/api/recipe', async (req, res) => {
  const { ingredients } = req.body ?? {}

  if (!ingredients || !String(ingredients).trim()) {
    return res.status(400).json({ error: 'Please provide ingredients.' })
  }

  if (String(ingredients).length > 500) {
    return res.status(400).json({ error: 'Ingredients list is too long (max 500 characters).' })
  }

  const model = process.env.AI_MODEL
  if (!model) {
    return res.status(500).json({ error: 'Missing AI_MODEL in backend environment.' })
  }

  try {
    const client = getClient()
    const response = await client.responses.create({
      model,
      temperature: 0.7,
      input: [
        {
          role: 'system',
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: `Here are my available ingredients: ${ingredients}`,
        },
      ],
    })

    const recipe = response.output_text?.trim()

    if (!recipe) {
      return res.status(502).json({ error: 'The AI returned an empty response.' })
    }

    return res.json({ recipe })
  } catch (error) {
    console.error('Recipe generation error:', error?.message)
    return res.status(500).json({ error: 'Failed to generate recipe. Please try again.' })
  }
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.listen(port, () => {
  console.log(`MasterChef API running on http://localhost:${port}`)
})
