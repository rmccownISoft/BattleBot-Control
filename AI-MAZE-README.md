# AI Maze Navigator for BattleBot

## Overview
The AI Maze Navigator allows students to describe a maze path in natural language, and ChatGPT will automatically convert it into robot commands!

## Perfect for Educational Activities
- **Hands-on Learning**: Kids describe their solution, AI translates it to code
- **Immediate Feedback**: See if their path description works in the maze
- **Block-Based Navigation**: Uses "blocks" as units (configurable size)
- **No Coding Required**: Natural language input makes it accessible

## Setup Instructions

### 1. Get an OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Create an account or sign in
3. Click "Create new secret key"
4. Copy the key (starts with `sk-`)
5. **IMPORTANT**: Keep this key private!

### 2. Access the AI Maze Navigator
1. Connect to your robot's WiFi network (e.g., `robot-two`)
2. Open browser to `http://battlebot.local/` or `http://192.168.4.1/`
3. Click the **settings icon** (gear) in top-right
4. Click **"🤖 AI Maze Navigator"**

### 3. Configure Settings
1. **Enter API Key**: Paste your OpenAI key and click "Save Key"
   - Key is stored in browser localStorage (per device)
   - You only need to enter it once per browser
   
2. **Set Block Size**: How big is each maze square? (default: 30cm)
   - Measure your maze squares with a ruler
   - This helps the AI calculate timing
   
3. **Choose Speed**: How fast should the robot move?
   - **Slow (300)**: Good for testing
   - **Medium (512)**: Balanced speed (default)
   - **Fast (700)**: Quick navigation
   - **Very Fast (900)**: Maximum speed

### 4. Describe the Maze Path

Example descriptions that work well:

```
"Go forward 3 blocks, turn left, go forward 2 blocks, turn right, go forward 1 block, then stop"
```

```
"Start by moving forward 2 blocks. Turn right. Move forward 4 blocks. Turn left. Go forward 1 block and stop."
```

```
"Forward 1 block, left turn, forward 2 blocks, right turn, forward 3 blocks, stop"
```

### 5. Review and Run
1. The AI will:
   - Show you the program it created
   - Display each step with timing and speed
   - Explain what it understood

2. You can:
   - **Edit**: Click "✏️ Modify" to adjust timing
   - **Run**: Click "▶ Run on Robot" to execute
   - **Start Over**: Try a different path

## Teaching Tips

### Activity Ideas
1. **Maze Challenge**: Kids describe solution, robot executes it
2. **Iterative Learning**: If it doesn't work, refine the description
3. **Compare Methods**: Try AI vs manual program builder
4. **Team Work**: One describes, one observes, iterate together

### Best Practices
- Start with simple paths (2-3 moves)
- Use clear directional language
- Specify number of blocks for each move
- Always end with "stop"

### Troubleshooting

**Robot doesn't move correctly?**
- Double-check block size setting matches your maze
- Adjust timing in edit mode (click ✏️ Modify)
- Try a slower speed for more control

**AI doesn't understand?**
- Be specific: "forward 2 blocks" not "go a bit forward"
- Use the command words: forward, backward, left, right, stop
- Break complex paths into steps

**API Error?**
- Check your API key is correct
- Ensure you have OpenAI credits/billing set up
- Verify internet connection (computer and NodeMCU on same network)

## How It Works

1. **Browser calls OpenAI API** (not the NodeMCU)
   - Your computer/tablet does the AI work
   - NodeMCU only receives the final robot commands
   
2. **AI translates to commands**:
   - "forward 3 blocks" → FORWARD action, calculated time, speed
   - "turn left" → LEFT action, 0.5 seconds, lower speed
   
3. **NodeMCU executes** like the Program Builder

## Cost Information
- Uses OpenAI's `gpt-4o-mini` model (very affordable)
- Typical maze description: ~$0.001-0.003 per request
- A $5 credit could handle 1000+ maze descriptions

## Security Note
⚠️ **The API key is stored in browser localStorage**
- Each computer/tablet needs its own key entry
- Key is visible in browser if someone inspects the code
- For classroom use: Consider getting a project-specific key with usage limits
- Never commit API keys to GitHub!

## Files Added
- `data/ai-maze.html` - Main page
- `data/ai-maze.css` - Styling
- `data/ai-maze.js` - OpenAI integration & logic
- `data/index.html` - Updated with navigation link

## Technical Details
- **Model**: GPT-4o-mini (fast, cost-effective)
- **Direct API Call**: Made from browser JavaScript
- **No Proxy Needed**: Browser handles HTTPS to OpenAI
- **NodeMCU Role**: Just receives and executes final commands
- **Compatible**: Works with existing program execution system

## Next Steps
1. Upload files to NodeMCU SPIFFS filesystem
2. Test with a simple maze
3. Calibrate block size and speed for your specific robot
4. Have fun! 🤖

---

**Questions?** The AI is designed to be forgiving - experiment with different ways of describing paths!
