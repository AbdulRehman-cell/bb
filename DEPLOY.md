# Deployment Guide (Render)

1. **Environment Setup**: Push your code to a GitHub repository.
2. **Create Render Service**: 
   - Login to [Render](https://dashboard.render.com).
   - Click "New +" -> "Web Service".
   - Connect your GitHub repo.
3. **Configuration**:
   - Runtime: Node
   - Build Command: `npm install && npm run build`
   - Start Command: `node server/index.js`
4. **Environment Variables**:
   - Add `MONGO_URI` with your MongoDB connection string.
5. **Deploy**: Click "Create Web Service". Render will automatically build using the `render.yaml` configuration.

**Commands**:
- Local Dev: `npm run dev`
- Build: `npm run build`
- Deploy: `git push origin main`