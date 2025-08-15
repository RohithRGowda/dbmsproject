 function hidegobackbtn(){
 const Viewtable =    window.location.pathname === '/viewpatientdetails'
        const backbtn = document.getElementById('goBackButton');
        if(backbtn){
            backbtn.style.display= Viewtable ? 'none':'block';
        }
    }

hidegobackbtn();