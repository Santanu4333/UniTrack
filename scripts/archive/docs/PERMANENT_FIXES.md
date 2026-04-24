# Permanent Solutions for Common Issues

## 🚀 Server Startup Issues

### **Automatic Startup Script (Recommended)**

Use the pre-made startup scripts that automatically handle conflicts:

**Windows Batch File:**
```cmd
start-dev-server.bat
```

**PowerShell Script:**
```powershell
.\start-dev.ps1
```

### **Enhanced NPM Scripts**

The `package.json` now includes automatic cleanup scripts:

```bash
# Clean start (clears cache only)
npm run dev:clean

# Automatic start (kills processes + clears cache)
npm run dev:auto
```

## 🔧 What These Fixes Do

1. **Kill Conflicting Processes**: Automatically terminates any Node.js processes using port 3000
2. **Clear Next.js Cache**: Removes the `.next` directory to prevent build conflicts
3. **Clean Startup**: Ensures fresh server initialization every time

## 🛠️ Manual Commands (If Needed)

If you prefer manual control:

```bash
# Kill all Node.js processes
taskkill /IM node.exe /F

# Clear Next.js cache
rd /s /q .next

# Start development server
npm run dev
```

## ⚡ Quick Recovery Commands

For immediate fixes when server won't start:

```bash
# One-liner fix
taskkill /IM node.exe /F && rd /s /q .next && npm run dev
```

## 📱 Mobile Access Permanently

To ensure mobile access works consistently:

1. **Always use ngrok after server starts:**
   ```bash
   npx ngrok http 3000
   ```

2. **Save your ngrok URL** for repeated use during development sessions

3. **Use the enhanced startup scripts** to prevent server conflicts

## 🔒 Prevention Tips

- **Use the automatic scripts** instead of manual `npm run dev`
- **Close terminals properly** when stopping the server
- **Run cleanup before starting** if you encounter issues
- **Check port availability** with `netstat -ano | findstr :3000`

## 🎯 Best Practices

1. **Always start with clean state**: Use `npm run dev:auto`
2. **Monitor terminal output**: Watch for error messages
3. **Use dedicated terminals**: Keep server and ngrok in separate windows
4. **Document working URLs**: Save successful ngrok URLs for quick access

These solutions will permanently eliminate the "server failed to start" issue!