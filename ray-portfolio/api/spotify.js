import { spotify } from '../server/spotify.mjs'
import { redisStore } from '../server/store.mjs'

export default spotify(redisStore(process.env), process.env.SPOTIFY_CLIENT_ID)
