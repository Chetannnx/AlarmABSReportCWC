// ==============================
// 🔥 API CONFIG
// ==============================
const REPORT_API = "http://192.168.1.24:3000/api/alarm-report";
const REPORT_PDF_API = "http://192.168.1.24:3000/api/alarm-report-pdf";


// ==============================
// 🔍 LOAD TABLE DATA
// ==============================
// async function loadReport() {

//     try {
//         setStatus("● Loading data...");

//         const res = await fetch(REPORT_API);

//         if (!res.ok) throw new Error("API failed");

//         const data = await res.json();

//         renderTable(data);

//         setStatus("✔ Data Loaded");

//     } catch (err) {
//         console.error("❌ Fetch Error:", err);
//         setStatus("❌ Error loading data");
//     }
// }

async function loadReport() {

    const start =
        document.getElementById("fromDate").value;

    const end =
        document.getElementById("toDate").value;

    const url =
        REPORT_API +
        "?start=" + encodeURIComponent(start) +
        "&end=" + encodeURIComponent(end);

    const res = await fetch(url);

    const data = await res.json();

    renderTable(data);

}


let pdfZoom = 1;


// function previewReport(batchNo, startTime, endTime) {

//     const url = `${REPORT_PDF_API}?batch=${batchNo}&start=${startTime}&end=${endTime}#toolbar=0`;

//     console.log("📤 Sending:", url);

//     document.getElementById("pdfFrame").src = url;
//     document.getElementById("openNewTab").href = url;

//     document.getElementById("pdfOverlay").style.display = "flex";
// }

// function previewReport() {

//     setStatus("📄 Loading report...");

//     const url = REPORT_PDF_API;

//     document.getElementById("pdfFrame").src = url;
//     document.getElementById("openNewTab").href = url;
//     document.getElementById("pdfOverlay").style.display = "flex";

// }

function previewReport() {

    const start =
        document.getElementById("fromDate").value;

    const end =
        document.getElementById("toDate").value;

    const url =
        REPORT_PDF_API +
        "?start=" + encodeURIComponent(start) +
        "&end=" + encodeURIComponent(end);

    document.getElementById("pdfFrame").src = url;

    document.getElementById("openNewTab").href = url;

    document.getElementById("pdfOverlay").style.display = "flex";

}


function closeReport() {
    document.getElementById("pdfOverlay").style.display = "none";
    document.getElementById("pdfFrame").src = "";
    setStatus("● Back to table view");
}

function refreshPdf() {
    const frame = document.getElementById("pdfFrame");
    frame.src = REPORT_PDF_API + "?t=" + new Date().getTime();
}
// function refreshPdf() {

//     const frame = document.getElementById("pdfFrame");

//     frame.src = REPORT_PDF_API + "?_=" + Date.now();

// }

function zoomIn() {
    pdfZoom += 0.1;
    applyZoom();
}

function zoomOut() {
    if (pdfZoom > 0.5) {
        pdfZoom -= 0.1;
        applyZoom();
    }
}

function applyZoom() {
    const frame = document.getElementById("pdfFrame");
    const label = document.getElementById("zoomLabel");

    frame.style.transform = `scale(${pdfZoom})`;
    frame.style.transformOrigin = "top left";
    frame.style.width = `${100 / pdfZoom}%`;
    frame.style.height = `${100 / pdfZoom}%`;

    label.innerText = Math.round(pdfZoom * 100) + "%";
}


function renderTable(data) {

    const tbody = document.querySelector("#reportTable tbody");
    tbody.innerHTML = "";

    if (!data || data.length === 0) {
        tbody.innerHTML =
            `<tr><td colspan="6">No Data Found</td></tr>`;
        return;
    }

    data.forEach(row => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${formatDateTime(row["In Time"])}</td>
            <td>${formatDateTime(row["Clear Time"])}</td>
            <td>${formatDateTime(row["Acknowledgement Time"])}</td>
            <td>${row["Alarm Text"] || "-"}</td>
            <td>${row.Status || "-"}</td>

            <td>
    <button class="action-btn" onclick="previewReport()">
        📄 Preview
    </button>
</td>
        `;

        tbody.appendChild(tr);
    });

}

function formatDate(val) {
    if (!val) return "-";
    return new Date(val).toLocaleDateString();
}

function formatTime(val) {
    if (!val) return "-";
    return new Date(val).toLocaleTimeString();
}


function formatDateTime(val) {

    if (!val) return "";

    // 🔥 Direct SQL datetime string
    return val
        .replace("T", " ")
        .replace(".000Z", "");
}

// ==============================
// 🔥 STATUS HELPER
// ==============================
function setStatus(msg) {
    document.getElementById("reportStatus").innerText = msg;
}


// ==============================
// 🚀 WINCC UNIFIED START (IMPORTANT)
// ==============================
WebCC.start(
    function (result) {
        if (result) {
            console.log("❌ WebCC start failed");
            return;
        }

        console.log("✅ WebCC started");

        // 🔥 Load data when CWC starts
        loadReport();
    },
    {
        // optional config
        methods: {},
        properties: {},
        events: []
    }
);