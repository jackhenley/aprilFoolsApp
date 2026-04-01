import { fal } from '@fal-ai/client'

export const maxDuration = 60

const DEFAULT_PROMPT =
  'make me look like a jaw-dropping professional model, chiseled jawline, ' +
  'glowing flawless skin, perfect white teeth, smoldering gaze, magazine cover, ' +
  'HDR photography, studio lighting, irresistible, scientifically attractive'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  fal.config({ credentials: process.env.FAL_KEY })

  const { imageBase64, prompt } = req.body

  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '')
  const buffer = Buffer.from(base64Data, 'base64')
  const blob = new Blob([buffer], { type: 'image/jpeg' })

  const uploadedUrl = await fal.storage.upload(blob)

  const result = await fal.subscribe('fal-ai/flux/dev/image-to-image', {
    input: {
      image_url: uploadedUrl,
      prompt: prompt || DEFAULT_PROMPT,
      strength: 0.55,
      num_inference_steps: 40,
      guidance_scale: 5.0,
    },
  })

  res.json({ url: result.data.images[0].url })
}
