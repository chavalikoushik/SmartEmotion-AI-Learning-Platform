/* ELEMENTS */

const emotionPageBtn = document.getElementById('emotion-page-btn');
const emotionPage = document.getElementById('emotion-page');
const backBtn = document.getElementById('back-btn');
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const emotionText = document.getElementById('emotion-text');
const learningStatus = document.getElementById('learning-status');
const aiRecommendation = document.getElementById('ai-recommendation');
const focusScore = document.getElementById('focus-score');
const adaptiveTitle = document.getElementById('adaptive-title');
const adaptiveDescription = document.getElementById('adaptive-description');
const loader = document.getElementById('loader');

const detectionStatus =

document.getElementById(
    'detection-status'
);


/* VARIABLES */

let stream = null;
let detectionInterval = null;

let emotionCounts = {

    happy:0,
    neutral:0,
    sad:0,
    angry:0,
    surprise:0

};


/* OPEN EMOTION PAGE */

emotionPageBtn.addEventListener(

    'click',

    function(event){

        event.preventDefault();

        event.stopPropagation();

        emotionPage.classList.add(
            'active'
        );

        document.body.style.overflow =
        'hidden';

    }

);


/* BACK BUTTON */

backBtn.addEventListener(

    'click',

    function(event){

        event.preventDefault();

        event.stopPropagation();

        stopDetection();

        emotionPage.classList.remove(
            'active'
        );

        document.body.style.overflow =
        'auto';

    }

);


/* STOP BUTTON */

stopBtn.addEventListener(

    'click',

    function(event){

        event.preventDefault();

        event.stopPropagation();

        stopDetection();

    }

);


/* STOP DETECTION */

function stopDetection(){

    if(detectionInterval){

        clearInterval(
            detectionInterval
        );

        detectionInterval = null;

    }

    if(stream){

        stream.getTracks().forEach(

            track => track.stop()

        );

        stream = null;

    }

    video.pause();

    video.srcObject = null;

    loader.style.display = 'none';

    detectionStatus.innerText =

    'Detection stopped';

}


/* START CAMERA */

startBtn.addEventListener(

    'click',

    async function(event){

        event.preventDefault();

        event.stopPropagation();

        try{

            if(stream){

                return;

            }

            loader.style.display =
            'block';

            emotionText.innerText =

            'Starting Camera...';

            detectionStatus.innerText =

            'Initializing webcam...';

            stream =

            await navigator.mediaDevices.getUserMedia({

                video:true,
                audio:false

            });

            video.srcObject = stream;

            await video.play();

            setTimeout(() => {

                startEmotionDetection();

            }, 1000);

        }

        catch(error){

            console.log(error);

            emotionText.innerText =
            'Camera Access Denied';

            detectionStatus.innerText =

            'Camera permission denied';

            loader.style.display =
            'none';

        }

    }

);


/* START DETECTION */

function startEmotionDetection(){

    if(detectionInterval){

        clearInterval(
            detectionInterval
        );

    }

    detectionInterval = setInterval(

        async () => {

            try{

                if(

                    !video.srcObject ||

                    video.videoWidth === 0 ||

                    video.videoHeight === 0

                ){

                    return;

                }

                canvas.width =
                video.videoWidth;

                canvas.height =
                video.videoHeight;

                const context =

                canvas.getContext('2d');

                context.drawImage(

                    video,
                    0,
                    0,
                    canvas.width,
                    canvas.height

                );

                const imageData =

                canvas.toDataURL(

                    'image/jpeg',
                    0.7

                );

                if(window.isDetecting){

                    return;

                }

                window.isDetecting = true;

                detectionStatus.innerText =

                'Analyzing emotion...';

                const response =

                await fetch(

                    'http://127.0.0.1:5001/detect_emotion',

                    {

                        method:'POST',

                        headers:{

                            'Content-Type':
                            'application/json'

                        },

                        body:JSON.stringify({

                            image:imageData,

                            user_name:

                            localStorage.getItem(
                                'currentUser'
                            )

                        })

                    }

                );

                const data =
                await response.json();

                window.isDetecting = false;

                loader.style.display =
                'none';

                detectionStatus.innerText =

                'Emotion detected successfully';

                emotionPage.classList.add(
                    'active'
                );

                if(data.error){

                    emotionText.innerText =
                    data.error;

                    detectionStatus.innerText =

                    'Detection failed';

                    return;

                }

                emotionText.innerText =

                data.emotion.toUpperCase();

                learningStatus.innerText =

                `Current emotion detected: ${data.emotion}`;

                aiRecommendation.innerText =

                `AI recommends personalized learning based on ${data.emotion} emotion.`;

                focusScore.innerText =

                `${data.focus}%`;

                /* ADAPTIVE LEARNING LOGIC */

                if(data.emotion === 'happy'){

                    adaptiveTitle.innerText =
                    'Advanced Learning Mode';

                    adaptiveDescription.innerText =
                    'AI detected high engagement. Recommended: difficult exercises and problem solving activities.';

                }

                else if(data.emotion === 'neutral'){

                    adaptiveTitle.innerText =
                    'Normal Learning Mode';

                    adaptiveDescription.innerText =
                    'AI detected stable focus. Continue with current learning content.';

                }

                else if(data.emotion === 'sad'){

                    adaptiveTitle.innerText =
                    'Motivation Support Mode';

                    adaptiveDescription.innerText =
                    'AI detected low engagement. Recommended: short break and simpler revision topics.';

                }

                else if(data.emotion === 'angry'){

                    adaptiveTitle.innerText =
                    'Relaxation Recommended';

                    adaptiveDescription.innerText =
                    'AI detected stress or frustration. Recommended: pause learning for a few minutes.';

                }

                else if(data.emotion === 'surprise'){

                    adaptiveTitle.innerText =
                    'Interactive Learning Mode';

                    adaptiveDescription.innerText =
                    'AI detected curiosity. Recommended: interactive quizzes and activities.';

                }

                updateEmotionChart(
                    data.emotion
                );

                addEmotionHistory(
                    data.emotion
                );

                loadBackendAnalytics();

            }

            catch(error){

                window.isDetecting = false;

                console.log(error);

                emotionText.innerText =
                'Detection Error';

                detectionStatus.innerText =

                'Detection failed';

            }

        },

        7000

    );

}


/* CHART */

const ctx =

document.getElementById(
    'emotionChart'
);

const emotionChart = new Chart(ctx, {

    type:'doughnut',

    data:{

        labels:[

            'Happy',
            'Neutral',
            'Sad',
            'Angry',
            'Surprise'

        ],

        datasets:[{

            data:[0,0,0,0,0],

            backgroundColor:[

                '#22c55e',
                '#3b82f6',
                '#f59e0b',
                '#ef4444',
                '#8b5cf6'

            ]

        }]

    }

});


/* UPDATE CHART */

function updateEmotionChart(emotion){

    if(

        emotionCounts[emotion]

        !== undefined

    ){

        emotionCounts[emotion]++;

    }

    emotionChart.data.datasets[0].data = [

        emotionCounts.happy,
        emotionCounts.neutral,
        emotionCounts.sad,
        emotionCounts.angry,
        emotionCounts.surprise

    ];

    emotionChart.update();

}


/* HISTORY */

function addEmotionHistory(emotion){

    const historyList =

    document.getElementById(
        'history-list'
    );

    const historyItem =

    document.createElement(
        'div'
    );

    historyItem.classList.add(
        'history-item'
    );

    historyItem.innerText =

    `${emotion.toUpperCase()} detected at ${new Date().toLocaleTimeString()}`;

    historyList.prepend(
        historyItem
    );

}


/* DARK MODE */

const themeToggle =

document.getElementById(
    'theme-toggle'
);

themeToggle.onclick = () => {

    document.body.classList.toggle(
        'dark-mode'
    );

};


/* LOGOUT */

const logoutBtn =

document.querySelector(
    '.logout-btn'
);

logoutBtn.onclick = () => {

    stopDetection();

    localStorage.removeItem(
        'userLoggedIn'
    );

    localStorage.removeItem(
        'currentUser'
    );

    window.location.href =
    'login.html';

};


/* SAFE CAMERA STOP */

window.addEventListener(

    'beforeunload',

    () => {

        stopDetection();

    }

);


/* LOAD SESSION HISTORY */

async function loadSessions(){

    try{

        const response =

        await fetch(

            'http://127.0.0.1:5001/get_sessions'
        );

        const data =
        await response.json();

        if(data.sessions){

            data.sessions.forEach(

                session => {

                    addEmotionHistory(
                        session.emotion
                    );

                    if(

                        emotionCounts[
                            session.emotion
                        ] !== undefined

                    ){

                        emotionCounts[
                            session.emotion
                        ]++;

                    }

                }

            );

            emotionChart.data.datasets[0].data = [

                emotionCounts.happy,
                emotionCounts.neutral,
                emotionCounts.sad,
                emotionCounts.angry,
                emotionCounts.surprise

            ];

            emotionChart.update();

        }

    }

    catch(error){

        console.log(error);

    }

}

loadSessions();


/* DOWNLOAD SESSION REPORT */

const downloadReportBtn =

document.getElementById(
    'download-report-btn'
);

downloadReportBtn.addEventListener(

    'click',

    () => {

        const reportContent =

`
<!DOCTYPE html>

<html>

<head>

<title>
SmartEmotion Report
</title>

<style>

body{

    font-family:Arial, sans-serif;

    background:#f1f5f9;

    padding:40px;

    color:#0f172a;

}

.report-container{

    max-width:800px;

    margin:auto;

    background:white;

    padding:40px;

    border-radius:20px;

    box-shadow:
    0 10px 30px rgba(0,0,0,0.1);

}

h1{

    color:#2563eb;

    margin-bottom:10px;

}

.section{

    margin-top:30px;

}

.label{

    font-weight:bold;

    color:#334155;

}

.value{

    margin-top:8px;

    font-size:18px;

}

.footer{

    margin-top:40px;

    text-align:center;

    color:#64748b;

}

</style>

</head>

<body>

<div class="report-container">

<h1>
SmartEmotion Session Report
</h1>

<p>
AI-Powered Emotion Based Learning Analysis
</p>

<div class="section">

<div class="label">
Detected Emotion
</div>

<div class="value">
${emotionText.innerText}
</div>

</div>

<div class="section">

<div class="label">
Focus Score
</div>

<div class="value">
${focusScore.innerText}
</div>

</div>

<div class="section">

<div class="label">
Learning Status
</div>

<div class="value">
${learningStatus.innerText}
</div>

</div>

<div class="section">

<div class="label">
AI Recommendation
</div>

<div class="value">
${aiRecommendation.innerText}
</div>

</div>

<div class="section">

<div class="label">
Adaptive Learning Mode
</div>

<div class="value">
${adaptiveTitle.innerText}
</div>

</div>

<div class="section">

<div class="label">
Generated Time
</div>

<div class="value">
${new Date().toLocaleString()}
</div>

</div>

<div class="footer">

SmartEmotion AI Learning Platform

</div>

</div>

</body>

</html>
`;

        const blob = new Blob(

            [reportContent],

            {

                type:'text/html'

            }

        );

        const link =

        document.createElement(
            'a'
        );

        link.href =

        URL.createObjectURL(blob);

        link.download =
        'SmartEmotion_Report.html';

        link.click();

    }

);


/* CLEAR SESSION HISTORY */

const clearHistoryBtn =

document.getElementById(
    'clear-history-btn'
);

clearHistoryBtn.addEventListener(

    'click',

    async () => {

        const confirmClear =

        confirm(

            'Clear all session history?'
        );

        if(!confirmClear){

            return;

        }

        try{

            await fetch(

                'http://127.0.0.1:5001/clear_sessions',

                {

                    method:'DELETE'

                }

            );

            document.getElementById(
                'history-list'
            ).innerHTML = '';

            emotionCounts = {

                happy:0,
                neutral:0,
                sad:0,
                angry:0,
                surprise:0

            };

            emotionChart.data.datasets[0].data = [

                0,0,0,0,0

            ];

            emotionChart.update();

            alert(
                'Session History Cleared'
            );

        }

        catch(error){

            console.log(error);

        }

    }

);


/* LOAD BACKEND ANALYTICS */

async function loadBackendAnalytics(){

    try{

        const response =

        await fetch(

            'http://127.0.0.1:5001/admin_analytics'
        );

        const data =
        await response.json();

        const backendTotal =

        document.getElementById(
            'backend-total'
        );

        const backendLatest =

        document.getElementById(
            'backend-latest'
        );

        if(backendTotal){

            backendTotal.innerText =

            `Total Sessions: ${data.total_sessions}`;

        }

        if(backendLatest){

            backendLatest.innerText =

            `Latest Emotion: ${data.latest_emotion}`;

        }

    }

    catch(error){

        console.log(error);

    }

}

loadBackendAnalytics();

setInterval(

    loadBackendAnalytics,

    7000

);