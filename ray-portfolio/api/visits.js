import { visits } from '../server/visits.mjs'
import { redisStore } from '../server/store.mjs'

export default visits(redisStore(process.env))
