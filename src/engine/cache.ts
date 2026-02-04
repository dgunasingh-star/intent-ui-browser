/**
 * Response Cache for Intent Engine
 *
 * Simple in-memory LRU cache that stores Agent responses.
 * Key insight: This caches actual Agent responses, not fabricated data.
 *
 * Benefits:
 * - 100% token savings for repeated queries
 * - Near-instant response for cached queries (<10ms)
 * - Automatic cleanup of stale entries
 */

import type { AgentResponse } from './Agent'

interface CacheEntry {
  response: AgentResponse
  timestamp: number
  hits: number
}

interface CacheStats {
  hits: number
  misses: number
  size: number
  hitRate: string
}

// Cache configuration
const DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes
const MAX_ENTRIES = 100 // Prevent unbounded growth

// In-memory cache storage
const cache = new Map<string, CacheEntry>()

// Stats tracking
let totalHits = 0
let totalMisses = 0

/**
 * Normalize intent string for cache key
 * Makes cache lookups case-insensitive and whitespace-tolerant
 */
export function getCacheKey(intent: string): string {
  return intent
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ') // Normalize whitespace
}

/**
 * Get a cached response if available and not expired
 */
export function getFromCache(intent: string, ttl: number = DEFAULT_TTL): AgentResponse | null {
  const key = getCacheKey(intent)
  const entry = cache.get(key)

  if (!entry) {
    totalMisses++
    console.log('[CACHE] Miss:', key.slice(0, 50))
    return null
  }

  // Check if entry has expired
  const age = Date.now() - entry.timestamp
  if (age > ttl) {
    cache.delete(key)
    totalMisses++
    console.log('[CACHE] Expired:', key.slice(0, 50), `(age: ${Math.round(age / 1000)}s)`)
    return null
  }

  // Cache hit!
  entry.hits++
  totalHits++
  console.log('[CACHE] Hit:', key.slice(0, 50), `(hits: ${entry.hits})`)
  return entry.response
}

/**
 * Store a response in the cache
 */
export function setInCache(intent: string, response: AgentResponse): void {
  const key = getCacheKey(intent)

  // Enforce max entries (simple LRU: remove oldest when full)
  if (cache.size >= MAX_ENTRIES) {
    const oldestKey = findOldestEntry()
    if (oldestKey) {
      cache.delete(oldestKey)
      console.log('[CACHE] Evicted oldest entry:', oldestKey.slice(0, 50))
    }
  }

  cache.set(key, {
    response,
    timestamp: Date.now(),
    hits: 0,
  })

  console.log('[CACHE] Stored:', key.slice(0, 50))
}

/**
 * Find the oldest cache entry (for LRU eviction)
 */
function findOldestEntry(): string | null {
  let oldestKey: string | null = null
  let oldestTime = Infinity

  for (const [key, entry] of cache.entries()) {
    if (entry.timestamp < oldestTime) {
      oldestTime = entry.timestamp
      oldestKey = key
    }
  }

  return oldestKey
}

/**
 * Clear the entire cache
 */
export function clearCache(): void {
  const size = cache.size
  cache.clear()
  console.log('[CACHE] Cleared', size, 'entries')
}

/**
 * Clear expired entries only
 */
export function pruneExpired(ttl: number = DEFAULT_TTL): number {
  const now = Date.now()
  let pruned = 0

  for (const [key, entry] of cache.entries()) {
    if (now - entry.timestamp > ttl) {
      cache.delete(key)
      pruned++
    }
  }

  if (pruned > 0) {
    console.log('[CACHE] Pruned', pruned, 'expired entries')
  }

  return pruned
}

/**
 * Get cache statistics
 */
export function getCacheStats(): CacheStats {
  const total = totalHits + totalMisses
  const hitRate = total > 0 ? ((totalHits / total) * 100).toFixed(1) + '%' : 'N/A'

  return {
    hits: totalHits,
    misses: totalMisses,
    size: cache.size,
    hitRate,
  }
}

/**
 * Check if a key exists in cache (without counting as hit/miss)
 */
export function hasInCache(intent: string, ttl: number = DEFAULT_TTL): boolean {
  const key = getCacheKey(intent)
  const entry = cache.get(key)

  if (!entry) return false

  const age = Date.now() - entry.timestamp
  return age <= ttl
}

// Export default TTL for reference
export const CACHE_TTL = DEFAULT_TTL
