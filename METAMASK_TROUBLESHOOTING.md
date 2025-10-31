# MetaMask Troubleshooting Guide

## Issue: "Please install MetaMask" message appears even though MetaMask is installed

### Quick Fix Steps:

## 1. **Test MetaMask Detection**

Open this test file to verify MetaMask is working:
```
frontend/metamask-test.html
```

This will show you:
- ✅ Is MetaMask installed?
- ✅ Is MetaMask connected?
- ✅ What accounts are available?
- ✅ Debug information

---

## 2. **Common Issues & Solutions**

### Issue A: MetaMask Not Detected

**Symptoms:**
- Error message: "Please install MetaMask"
- `window.ethereum` is undefined

**Solutions:**

1. **Verify MetaMask is Installed:**
   - Check browser extensions
   - Look for MetaMask fox icon in toolbar
   - If not installed: https://metamask.io/download/

2. **Refresh the Page:**
   - Press `Ctrl + Shift + R` (hard refresh)
   - Clear cache and reload

3. **Check Browser:**
   - MetaMask works on: Chrome, Firefox, Edge, Brave
   - Does NOT work on: Internet Explorer, Safari (desktop)

4. **Extension Enabled:**
   - Go to browser extensions (`chrome://extensions/`)
   - Make sure MetaMask is enabled
   - Try disabling and re-enabling

---

### Issue B: MetaMask Locked

**Symptoms:**
- MetaMask installed but not responding
- Can't connect wallet

**Solutions:**

1. **Unlock MetaMask:**
   - Click MetaMask icon in toolbar
   - Enter your password
   - Click "Unlock"

2. **Check Network:**
   - Click MetaMask icon
   - At the top, select network dropdown
   - Make sure you're on the right network (or it will prompt to add Ganache)

---

### Issue C: Page Opens Before MetaMask Loads

**Symptoms:**
- Sometimes works, sometimes doesn't
- Works after refresh

**Solutions:**

✅ **ALREADY FIXED in updated `app.js`:**
- Added 100ms delay for MetaMask injection
- Added window load event listener
- Better error messages

**To apply fix:**
1. Make sure you're using the latest `app.js`
2. Hard refresh the page: `Ctrl + Shift + R`

---

## 3. **File Opening Method Matters**

### ❌ Wrong Way (May Cause Issues):
```
Double-clicking index.html
Opens as: file:///C:/Parth/block/frontend/index.html
```

**Problem:** Some browsers block extensions on `file://` URLs for security.

### ✅ Correct Ways:

**Option A: Live Server (Recommended)**
1. Install "Live Server" extension in VS Code
2. Right-click `index.html`
3. Select "Open with Live Server"
4. Opens as: `http://localhost:5500` or similar

**Option B: Python Server**
```bash
cd c:\Parth\block\frontend
python -m http.server 5500
```
Then open: `http://localhost:5500`

**Option C: Node.js http-server**
```bash
cd c:\Parth\block\frontend
npx http-server -p 5500
```
Then open: `http://localhost:5500`

---

## 4. **Step-by-Step Verification**

### Step 1: Test MetaMask Detection
1. Open `frontend/metamask-test.html` in browser
2. Should show "✅ MetaMask is installed and working!"
3. Click "Test MetaMask Connection"
4. Approve in MetaMask
5. Should see your account address

### Step 2: Check Console
1. Open browser DevTools: Press `F12`
2. Go to "Console" tab
3. Look for:
   - `✅ MetaMask detected!` (good)
   - `⚠️ MetaMask not detected` (problem)

### Step 3: Verify Ganache Connection
1. Make sure Ganache is running on port 7545
2. Check `solidity/ganache-data` folder exists
3. Backend should show:
   ```
   🔗 Blockchain: http://127.0.0.1:7545
   ```

---

## 5. **Browser-Specific Issues**

### Chrome / Brave / Edge:
- Usually works perfectly
- Check extensions are enabled

### Firefox:
- Works great with MetaMask
- May need to allow extension permissions

### Safari (macOS):
- Desktop Safari doesn't support MetaMask
- Use Chrome or Firefox instead
- Mobile Safari works with MetaMask mobile app

### Incognito / Private Mode:
- Extensions disabled by default
- Enable MetaMask in incognito settings:
  - Chrome: `chrome://extensions/` → MetaMask → "Allow in incognito"

---

## 6. **Updated Code Features**

The updated `app.js` now includes:

1. **Delayed Initialization:**
   ```javascript
   setTimeout(() => {
       checkWalletConnection();
       setupEventListeners();
   }, 100);
   ```

2. **Better Detection:**
   ```javascript
   if (!window.ethereum.isMetaMask) {
       showAlert('walletStatus', 'Please use MetaMask browser extension!', 'danger');
       return;
   }
   ```

3. **Window Load Event:**
   ```javascript
   window.addEventListener('load', function() {
       if (typeof window.ethereum !== 'undefined') {
           console.log('✅ MetaMask detected!');
       }
   });
   ```

---

## 7. **Still Not Working?**

### Try This Checklist:

- [ ] MetaMask extension installed?
- [ ] MetaMask extension enabled?
- [ ] MetaMask unlocked (entered password)?
- [ ] Using supported browser (Chrome/Firefox/Edge/Brave)?
- [ ] Opening via HTTP (not file://)?
- [ ] Ganache running on port 7545?
- [ ] Backend server running on port 3000?
- [ ] Hard refreshed page (Ctrl + Shift + R)?
- [ ] Checked browser console for errors (F12)?
- [ ] Tested with metamask-test.html?

---

## 8. **Testing Commands**

### Test MetaMask in Console:
Open browser console (F12) and run:

```javascript
// Check if MetaMask exists
console.log('MetaMask installed?', typeof window.ethereum !== 'undefined');

// Check if it's MetaMask
console.log('Is MetaMask?', window.ethereum?.isMetaMask);

// Check connection
console.log('Connected?', window.ethereum?.isConnected());

// Get accounts
window.ethereum.request({ method: 'eth_accounts' })
    .then(accounts => console.log('Accounts:', accounts));
```

---

## 9. **Expected Behavior**

### When Working Correctly:

1. **On Page Load:**
   - Console shows: `✅ MetaMask detected!`
   - "Connect Wallet" button visible
   - No error messages

2. **After Clicking "Connect Wallet":**
   - MetaMask popup appears
   - Shows "Connect to this site?"
   - After approval: Shows connected address
   - "Register" and "Login" buttons appear

3. **Network Switch:**
   - MetaMask asks to add/switch to Ganache network
   - Network details auto-filled
   - Approves and switches

---

## 10. **Alternative: MetaMask Mobile**

If desktop isn't working:

1. Install MetaMask app on phone
2. Open built-in browser in MetaMask app
3. Navigate to your frontend URL
4. Works the same way!

---

## Quick Test Script

Run this in your browser console when on the DAuth page:

```javascript
// Quick MetaMask Test
(async () => {
    console.clear();
    console.log('🔍 MetaMask Quick Test\n');
    
    // Test 1
    if (typeof window.ethereum === 'undefined') {
        console.error('❌ FAIL: window.ethereum not found');
        console.log('→ Install MetaMask: https://metamask.io/download/');
        return;
    }
    console.log('✅ PASS: window.ethereum exists');
    
    // Test 2
    if (!window.ethereum.isMetaMask) {
        console.error('❌ FAIL: Not MetaMask provider');
        return;
    }
    console.log('✅ PASS: MetaMask provider confirmed');
    
    // Test 3
    try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length === 0) {
            console.warn('⚠️ No accounts connected - click Connect Wallet');
        } else {
            console.log('✅ PASS: Account connected:', accounts[0]);
        }
    } catch (error) {
        console.error('❌ FAIL: Error getting accounts:', error.message);
    }
    
    console.log('\n🎉 MetaMask is working!');
})();
```

---

## Support

If none of these work:
1. Open `metamask-test.html`
2. Take screenshot of the results
3. Check browser console (F12) for any errors
4. Verify Ganache is running
5. Make sure backend is running

---

**Remember:** Hard refresh after any code changes: `Ctrl + Shift + R`
