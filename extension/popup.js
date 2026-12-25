// popup.js - handles login/logout in the extension popup 

const loginSection = document.getElementById('login-section')
const loggedSection = document.getElementById('logged-section')
const statusText = document.getElementById('status-text')
const errorMsg = document.getElementById('error-msg')

// popup open ayyaka check if already logged in or not

chrome.storage.local.get('veriscope_token',(result)=>{
    if(result.veriscope_token) {
        showLoggedIn()
    }
})

function showLoggedIn() {
    loginSection.style.display='none'
    loggedSection.style.display='block'
    statusText.textContent='✅ Connected to VeriScope'
    statusText.className='status-connected'
}
function showLoggedOut() {
    loginSection.style.display='block'
    loggedSection.style.display='none'
    statusText.textContent = 'Not logged in'
    statusText.className = 'status-disconnected'

}

// login button click ikkada

document.getElementById('login-btn').addEventListener('click',async()=>{
    const email=document.getElementById('email').value
    const password=document.getElementById('password').value
    errorMsg.textContent=''

    if(!email || !password) {
        erroeMsg.textContent='Please enter email and password'
        return
    }
    
    try{
        const response=await fetch('http://localhost:8000/auth/login',{
            method:'POST',
            headers: {
                'Content-Type':'application/json'
            },
            body:JSON.stringify({email,password})
        })
        if(!response.ok) {
            errorMsg.textContent='Invalid email or password'
            return
        }

        const data=await response.json()

        // save token to chrome.storage
        // chrome.storage persists across tabs and browser restarts
        // unlike localStorage which is per-tab

        chrome.storage.local.set({veriscope_token:data.access_token})

        showLoggedIn()
    }catch(err) {
        errorMsg.textContent='Could not connect to VeriScope'
    }



})

// logout button clicking hereeee

document.getElementById('logout-btn').addEventListener('click',()=>{
    chrome.storage.local.remove('veriscope-token')
    showLoggedOut()
})

// verify btn newly added for veryfying above 50 charsss..
document.getElementById('verify-btn').addEventListener('click', async () => {
    const text = document.getElementById('verify-text').value.trim()
    const out = document.getElementById('verify-result')
    if (text.length < 50) { out.textContent = 'Enter at least 50 characters'; return }
    out.textContent = 'Analyzing...'
    const { veriscope_token } = await chrome.storage.local.get('veriscope_token')
    try {
        const res = await fetch('http://localhost:8000/verify/text', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${veriscope_token}` },
            body: JSON.stringify({ text })
        })
        if (!res.ok) { out.textContent = `Request failed (${res.status})`; return }
        const d = await res.json()
        out.textContent = `${d.verdict} — ${d.confidence.toFixed(1)}% confidence`
    } catch (e) {
        out.textContent = 'Could not reach the VeriScope backend'
    }
})