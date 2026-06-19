import { ApiClient } from './client'
import type { AiRecommendationResponse } from './types'

export class AiService {
  static async recommend(prompt: string): Promise<AiRecommendationResponse> {
    const response = await ApiClient.post<AiRecommendationResponse>('/ai/recommend', {
      prompt,
    })
    return response
  }
}
