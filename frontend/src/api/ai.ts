import { ApiClient } from './client'

export interface AiRecommendationResponse {
  text: string
}

export class AiService {
  static async recommend(prompt: string): Promise<string> {
    const response = await ApiClient.post<AiRecommendationResponse>('/ai/recommend', {
      prompt,
    })
    return response.text
  }
}
