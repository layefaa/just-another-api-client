import {z} from 'zod';
// Add this at the top
import { UserSchema, BlogPostSchema } from "./schemas"
import type { User, BlogPost } from "./schemas"



class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  async get<T>(url: string, schema: z.ZodSchema<T>): Promise<T | null> {
    const response = await fetch(`${this.baseUrl}${url}`)
    const data: unknown = await response.json()

    const result = schema.safeParse(data)


    if (!result.success) {
      console.error("Validation failed:", result.error.flatten())
      return null
    }

    return result.data
  }


  async post<TBody, TResponse>(
     url: string,
     body: TBody,
     schema: z.ZodSchema<TResponse>
  ): Promise<TResponse | null> {
    const res = await fetch(`${this.baseUrl}${url}`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(body),
    })
    const data: unknown = await res.json()

    const result = schema.safeParse(data)
    if (!result.success) {
      console.error("Validation failed:", result.error.flatten())
      return null
    }
    return result.data
  }
}

// Combine everything you've built this week
type Result<T, E> =
   | { ok: true;  value: T }
   | { ok: false; error: E }

type ApiResult<T> = Result<T, string>

async function safeGet<T>(
   url: string,
   schema: z.ZodSchema<T>
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url)

    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
    }

    const data: unknown = await res.json()
    const result = schema.safeParse(data)

    if (!result.success) {
      return { ok: false, error: result.error.flatten().toString() }
    }

    return { ok: true, value: result.data }

  } catch (err: unknown) {
    if (err instanceof Error) return { ok: false, error: err.message }
    return { ok: false, error: "Unknown network error" }
  }
}

// 1. Instantiate and use the client
const client = new ApiClient("https://jsonplaceholder.typicode.com")

// 2. Write fetchUser using the client
async function fetchUser(id: string): Promise<User | null> {
  return client.get(`/users/${id}`, UserSchema)
}

// 3. Export everything from one api.ts file
export { ApiClient, safeGet, UserSchema, BlogPostSchema }
export type { User, BlogPost, ApiResult }