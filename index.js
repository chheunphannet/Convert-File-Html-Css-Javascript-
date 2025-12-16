

//1. Get DOM elements
const uplaodBtn = document.getElementById("openBtn");
const customSelect = document.getElementById("customSelect");
const optionsList = document.getElementById("optionsList");
const selectedText = document.getElementById("selectedText");
const dropdownIcon = document.getElementById("dropdownIcon");
const uploadBox = document.getElementById("upload");
const downloadBtn = document.getElementById("download-btn");
const restartBtn = document.getElementById("restart-btn");
//create icons
const wordIcon = document.createElement("i");
wordIcon.className = "ri-file-word-fill";
const pdfIcon = document.createElement("i");
pdfIcon.className = "ri-file-pdf-2-fill";
const pngIcon = document.createElement("i");
pngIcon.className = "ri-file-image-fill";
const pdfIcon2 = document.createElement("i");
pdfIcon2.className = "ri-file-pdf-2-fill";

//make button upload file work
uplaodBtn.addEventListener("click", function () {
    document.getElementById("fileInput").click();
});
//the list of items
const ENUM_OPTIONS = [
  { value: "WORD_TO_PDF", text: "Word to PDF", accept: "application/msword" },
  // { value: "PDF_TO_WORD", text: "PDF to Word", accept: "application/pdf" },
  { value: "PNG_TO_PDF", text: "PNG to PDF", accept: "image/" }
  // { value: "PDF_TO_PNG", text: "PDF to PNG", accept: "application/pdf" },
];

//get DOM elements for dropzone
const dropzone = document.getElementById("box-2");
const input = document.getElementById("fileInput");
const downFileName = document.getElementById("download-filename");
const supportedFormatsText = document.getElementById("supported-formats");
const pError = document.getElementById("p-error");
const fileNameText = document.getElementById("file-name-text");
const showInfoAboutFile = document.getElementById("show-info-about-file");
const loadinDot = document.getElementById("loading-text");
const previewHtml = document.getElementById("preview-html");
const lordIcon = document.querySelector("lord-icon");
const previewBtn = document.getElementById("preview-btn");
//store files
var storeFiles = [];

//handle files
function handleFiles(files) {
  if (!files || !files.length) return; // no file selected
  const file = files[0];

  const accept = acceptSelectConversionTool();
  if (!isAccepted(file, accept)) {
    showErrorText(
      "Unable to drop your file. Check the file size or format.",
      2000
    );
    console.warn("Rejected file type:", file.type, file.name);
    return;
  }

  //ui changed
  resetLoadingText();
  showInfoAboutFile.classList.add("show");
  fileNameText.innerText = file.name + " (" + niceBytes(file.size) + ")";
  fileNameText.classList.add("show");
  downFileName.classList.add("show");
  uploadBox.classList.add("hide");
  supportedFormatsText.classList.add("hide");
  disabledDownloadButton();

  //store file
  storeFiles = [file];
  console.log("Accepted file:", file.type, file.name, niceBytes(file.size));

  //converting
  if(accept === ACCEPT[2] || file.type === ACCEPT[3]){
    docxToPdf();
  }else if (accept === ACCEPT[0]) {
    imagesToPdf();
  }
  

}

//show error text
function showErrorText(errorMsg, timeout){
  pError.innerText = errorMsg;
  pError.classList.add("show");
  setTimeout(() => pError.classList.remove("show"), timeout);
}
//disable and enable download button
function disabledDownloadButton() {
  downloadBtn.disabled = true;
  downloadBtn.classList.add("disabled");
}
function enableDownloadButton() {
  downloadBtn.disabled = false;
  downloadBtn.classList.remove("disabled");
}
//restart button function
restartBtn.addEventListener("click", () => {

  if (previewHandler) {
    previewBtn.removeEventListener("click", previewHandler);
    previewHandler = null;
  }

  if (downloadHandler) {
    downloadBtn.removeEventListener("click", downloadHandler);
    downloadHandler = null;
  }

  if (imagesToPdfHandle){
     downloadBtn.removeEventListener("click", imagesToPdfHandle);
     downloadHandler = null;
  }
    //reset everything
  previewHtml.classList.remove("image");
  lordIcon.playerInstance.play();
  previewHtml.innerHTML = "";
  storeFiles = [];
  uploadBox.classList.remove("hide");
  supportedFormatsText.classList.remove("hide");
  showInfoAboutFile.classList.remove("show");
  fileNameText.classList.remove("show");
  downFileName.classList.remove("show");
  stopLoadingText();
});
// 1. Load Khmer Font (Run once)
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

const container = document.createElement("div");
var downloadHandler = null;

function docxToPdf() {
  const reader = new FileReader();

  reader.onload = function(event) {
    const arrayBuffer = event.target.result;

    mammoth.convertToHtml({ arrayBuffer: arrayBuffer })
      .then(function(result) {
        const html = result.value;
        // margin: 0 auto;    
        const style = `
          <style>
            .pdf-page {
              font-family: 'Battambang', Arial, sans-serif !important;
              width: 750px;      
              margin-left: 1rem;
              box-shadow: 0px 1px 10px rgba(0, 0, 0, 0.2);
              border-radius: 10px;
              background: white;
              color: #000;
              padding: 20px;      
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 15px;
            }
            th, td {
              border: 1px solid #000;
              padding: 5px;
              vertical-align: top;
            }
            tr { page-break-inside: avoid; }
          </style>
        `;

        container.innerHTML = style + '<div class="pdf-page">' + html + '</div>';

        if (typeof previewHtml !== 'undefined') {
            previewHtml.innerHTML = ""; 
            previewHtml.appendChild(container); // SHOW IT NOW

        }

        previewButton();
        stopProcessing(); 
        
        console.log("Conversion complete - Ready for download");
      })
      .catch(function(error) {
        console.error(error);
        stopProcessing();
        alert("Error converting file.");
      });
  };

  reader.readAsArrayBuffer(storeFiles[0]);

  // 6. Download Handler
  downloadHandler = () => {
    const element = container.querySelector(".pdf-page") || container;

    const opt = {
      margin:       10,
      filename:     'patient-history.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true, 
        scrollY: 0,
        onclone: (clonedDoc) => {
            clonedDoc.body.style.display = 'block';
        } 
      },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
    };

    
    html2pdf().from(element).set(opt).save();
    
  };
  
  downloadBtn.addEventListener("click", downloadHandler);
}

// Your stopProcessing (Keep this exactly as is)
function stopProcessing(){
  setTimeout(() => {
    if (lordIcon.playerInstance) {
      lordIcon.playerInstance.stop();
      stopLoadingText();
      enableDownloadButton();
      console.log("Animation stopped!");
    }
  }, 1000); // Reduced time since we show content immediately
}

var previewHandler = null;
function previewButton() {
  previewHandler = () => {
    previewHtml.classList.toggle("show");
  };
  previewBtn.addEventListener("click", previewHandler);
}
//accepted file types
const ACCEPT = [
  "image/", // any image type
  "application/pdf",
  "application/msword", // .doc
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
];

  // utility: human readable size
function niceBytes(bytes){
    if (bytes === 0) return '0 B';
    const units = ['B','KB','MB','GB','TB'];
    const e = Math.floor(Math.log(bytes)/Math.log(1024));
    return (bytes/Math.pow(1024,e)).toFixed(e ? 1 : 0) + ' ' + units[e];
}

function acceptSelectConversionTool() {
  return ACCEPT.find((item) => enumValue === item);
}

// is the file Accepted
function isAccepted(file, accept) {
  // const accept = acceptSelectConversionTool();
  const MAX_SIZE = 25 * 1024 * 1024; // 25MB in bytes

  const typeOk = !accept || !file.type || (
    accept.endsWith("/") ? file.type.startsWith(accept) : (
        accept === ACCEPT[2] 
            ? file.type === ACCEPT[2] || file.type === ACCEPT[3]
            : file.type === accept
    )
  );
  const sizeOk = file.size <= MAX_SIZE;
  return typeOk && sizeOk;
}
;["dragenter", "dragover"].forEach((evt) => {
  dropzone.addEventListener(
    evt,
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("hover");
    },
    { passive: false }
  );
});

;['dragleave','dragend','drop'].forEach(evt => {
        dropzone.addEventListener(evt, e => {
          e.preventDefault();
          e.stopPropagation();
          dropzone.classList.remove('hover');
        }, {passive:false});
      });

dropzone.addEventListener("drop", (e) => {
  if (!enumValue) {
    showErrorText("Please Select conversion tool!", 2000);
    return;
  }
  const dt = e.dataTransfer;
  if (dt && dt.files && dt.files.length) {
    handleFiles(dt.files);
  }
});

input.addEventListener("change", (e) => { //change event when file selected via file dialog
  if (!enumValue) {
    showErrorText("Please Select conversion tool!", 2000);
    return;
  }
  if (e.target.files && e.target.files.length) {
    handleFiles(e.target.files);
    input.value = "";
  }
});

function renderOptions() {
  ENUM_OPTIONS.forEach((option) => {
    const li = document.createElement("li");
    li.textContent = option.text;
    li.dataset.enumValue = option.value;
    li.accept = option.accept;
    li.addEventListener("click", handleOptionSelect);

    if (option.value === "WORD_TO_PDF") {
      li.prepend(wordIcon);
      li.icon = wordIcon;
    // } else if (option.value === "PDF_TO_WORD") {
    //   li.prepend(pdfIcon);
    //   li.icon = pdfIcon;
    } else if (option.value === "PNG_TO_PDF") {
      li.prepend(pngIcon);
      li.icon = pngIcon;
    } else if (option.value === "PDF_TO_PNG") {
      li.prepend(pdfIcon2);
      li.icon = pdfIcon2;
    }
    optionsList.appendChild(li);
  });
}

var enumValue;

function handleOptionSelect(event) {
  //The exact element that was clicked
  const selectLi = event.target;
  const value = selectLi.dataset.enumValue;
  const accept = selectLi.accept;
  enumValue = accept;
  const text = selectLi.textContent;
  const icon = selectLi.icon;

  selectedText.textContent = text;
  selectedText.prepend(icon.cloneNode(true));
  toggleDropdown();
  console.log(enumValue);
}

function toggleDropdown() {
  optionsList.classList.toggle("show");
  dropdownIcon.classList.toggle("rotate-icon");
}

customSelect.addEventListener("click", toggleDropdown);

document.addEventListener("click", (event) => {
  if (!event.target.closest(".custom-select-wrapper")) {
    if (optionsList.classList.contains("show")) {
      optionsList.classList.remove("show");
      dropdownIcon.classList.remove("rotate-icon");
    }
  }
});

let loadingInterval = null;

function resetLoadingText() {
  let dots = 1;

  const updateText = () => {
    const text = "Converting your document" + ".".repeat(dots);
    loadinDot.textContent = text;
    dots = dots === 3 ? 1 : dots + 1;
  };

  updateText(); 
  loadingInterval = setInterval(updateText, 500);
}

function stopLoadingText() {
  if (loadingInterval) {
    clearInterval(loadingInterval); 
    loadinDot.textContent = "file is completed !";
    loadingInterval = null; 
  }
}

const { jsPDF } = window.jspdf;
var imagesToPdfHandle = null;
function imagesToPdf(){
  imagesToPdfHandle = async() => {
    if (!storeFiles || storeFiles.length === 0) {
      alert("No images selected!");
      return;
    }

    const doc = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10; // 10mm margin
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;

    const loadImage = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.src = e.target.result;
          img.onload = () => resolve({ img: img, data: e.target.result });
          img.onerror = reject;
        };
        reader.readAsDataURL(file);
      });
    };

    try {
      const file = storeFiles[0];
      const { img, data } = await loadImage(file);
      const imgRatio = img.width / img.height;

      let finalWidth = usableWidth;
      let finalHeight = usableWidth / imgRatio;

      if (finalHeight > usableHeight) {
        finalHeight = usableHeight;
        finalWidth = usableHeight * imgRatio;
      }

      const xOffset = (pageWidth - finalWidth) / 2;
      const yOffset = margin; // Start at top margin

      doc.addImage(data, "JPEG", xOffset, yOffset, finalWidth, finalHeight);  
      doc.save("converted-images.pdf");
      console.log("PDF Saved!");
    } catch (error) {
      console.error("Error creating PDF:", error);
      alert("Something went wrong processing the images.");
    }
  }
  showPreviewImage(storeFiles[0]);
  previewButton();

  stopProcessing();
  downloadBtn.addEventListener("click", imagesToPdfHandle);
}

function showPreviewImage(file) {

  previewHtml.classList.add("image");

  const imgURL = URL.createObjectURL(file);
  const img = document.createElement("img");
  img.src = imgURL;
  img.style.maxWidth = "100%";
  // img.style.display = "block";
  img.style.marginLeft = "5rem";
  img.style.borderRadius = "10px";
  img.style.boxShadow = "0px 1px 10px rgba(0, 0, 0, 0.2)";

  previewHtml.innerHTML = "";
  previewHtml.appendChild(img);
}



renderOptions();
