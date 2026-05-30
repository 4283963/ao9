/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import zlib from 'zlib'
import authRoutes from './routes/auth.js'
import simulateRoutes from './routes/simulate.js'
import materialsRoutes from './routes/materials.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use((req: Request, res: Response, next: NextFunction) => {
  const acceptEncoding = req.headers['accept-encoding']
  if (acceptEncoding && acceptEncoding.includes('gzip')) {
    const originalWrite = res.write.bind(res)
    const originalEnd = res.end.bind(res)
    const gzip = zlib.createGzip({ level: 6 })
    res.setHeader('Content-Encoding', 'gzip')
    gzip.on('data', (chunk) => originalWrite(chunk))
    gzip.on('end', () => originalEnd())
    res.write = (chunk: any) => { gzip.write(chunk); return true }
    res.end = (chunk: any) => { if (chunk) gzip.write(chunk); gzip.end(); return (res as any) }
  }
  next()
})

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/simulate', simulateRoutes)
app.use('/api/materials', materialsRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
