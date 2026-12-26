import { guestbook } from '../server/guestbook.mjs'
import { redisStore } from '../server/store.mjs'

export default guestbook(redisStore(process.env), true)
