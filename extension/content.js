// ee content.js anedi chrome will inject in every page's DOM so that adi aa page lo unna htlm elements ni access cheyagalugutundi..
// ee page yokka main purpose is to first detect cheyali..if asalu adi article unna oage ey na..adi articel ey na ani.. danikosam ..manam document.querySelector('p') ani chesi ...asalu aani paras ni extract chesi ..adi nodelist ga ostundi querySelector aithe..so danni array ga marchadaniki Arrays.from() vadatham..vadaka appudu array methods anni ee kotha array meeda vadachu kabatti.. .reduce() .filter() .join()  ivanni vadatham.. so total chars oka 500 aina min undali ani limit ichi and oka heading, atleast 3 paras unte article ani pariganistam..mana conditions anni pettukuntam..tarvata extract chesi text ni..migata validation chestamm..


// page asalu news article la undha ledha ani to decide:

const isNewsArticle=()=>{
    const h1=document.querySelector('h1')
    const paragraphs=document.querySelectorAll('p')
    return h1 && paragraphs.length >=3
}

// extracting text from page..

const extractText=()=>{
    const title=document.querySelector('h1')?.innerText || ''
    const paragraphs=[...document.querySelectorAll('p')]
        .map(p=>p.innerText)
        .filter(text=>text.length>20)
        .join(' ')

        return `${title} ${paragraphs}`.substring(0,3000)
        // 3000 chars chalu for analysing ..antha slow kuda em avvadu..
}


const injectBadge=(result)=>{

    // mundhe edaina badge unte remove it..so that unnecessary ga duplication avvakunda

    const existing=document.getElementById('veriscope-badge')
    if(existing) existing.remove()

    const badge=document.createElement('div')
    badge.id='veriscope-badge'

    const isReal=result.verdict ==='REAL'
    const bgColor=isReal ? '#16a34a' : '#dc2626'
    const emoji= isReal ? '✅' : '⚠️'

    badge.innerHTML =`
       <div style="
       position:fixed;
       top:20px;
       right:20px;
       z-index:999999;
       background:${bgColor};
       color:white;
       padding:12px 16px;
       border-radius:12px;
       font-family:sans-serif;
       font-size:14px;
       font-weight:bold;
       box-shadow:0 4px 20px rgba(0,0,0,0.3);
       cursor:pointer;
       max-width:250px;
       line-height:1.4;
       ">
        
        ${emoji} VeriScope :  ${result.verdict}
        <br/>
        <span style="font-size:12px; font-weight:normal;opacity:0.9;">
            ${result.confidence.toFixed(1)}% confidence

        </span>
        <br/>
        <span style="font-size:11px ; font-weight:normal;opacity:0.8;">
            Click to dismiss

        </span>
        </div>
    `

    badge.onclick=()=>badge.remove()

    document.body.appendChild(badge)
        

}
// while loadng for API response show the loadimg badge 
const injectLoadingBadge=()=>{
    const existing=document.getElementById('veriscope-badge')
    if(existing) existing.remove()
        
    const badge=document.createElement('div')
    badge.id='veriscope-badge'
    badge.innerHTML=`
    <div style="
    position:fixed;
    top: 20px;
    right: 20px;
    z-index: 999999;
    background: #111827;
    color: white;
    padding: 12px 16px;
    border-radius: 12px;
    font-family: sans-serif;
    font-size: 13px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    ">
       🔍 VeriScope checking...
    </div>
`
document.body.appendChild(badge)


}

// idi the main fxn when page load this runs anamata

const checkArticle=async()=>{
    if (!isNewsArticle()) return
    
    const text = extractText()
    if (text.length < 100) return

    // deeniki luda needs jwt token .. endukante this is the function that makes the actual API call, and your API requires proof of login for every request.so we are taking..

    const result=await chrome.storage.local.get('veriscope_token')
    const token=result.veriscope_token

    if(!token) return 

    injectLoadingBadge()

    try{
        const response=await fetch('http://localhost:8000/verify/text',{
            method: 'POST',
            headers: {
                'Content-Type':'application/json',
                'Authorization':`Bearer ${token}`
            },
            body:JSON.stringify({text})
        })
        if(!response.ok) {
            document.getElementById('veriscope-badge')?.remove()
            return
        }
        const data=await response.json()
        injectBadge(data)
        // ah loading badge place lo ikkada real rsult pedutunnam

    }catch(err) {
        document.getElementById('veriscope-badge')?.remove()
        console.log('Veriscope:',err.message)
    }

}

window.addEventListener('load',checkArticle)




    
































