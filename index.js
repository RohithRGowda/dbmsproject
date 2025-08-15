const express = require('express');
const app = express()
const path = require('path');
const mysql = require('mysql')
const bodyparser = require('body-parser');
const re = require('./regex');
const { error } = require('console');
const db =mysql.createConnection({
    host :"localhost",
    user :"root",
    password:"Msd@0707",
    database : "covidvaccinemanagement"

})

db.connect( err =>{
if(err){
    throw err
}
console.log('My sql connected');
});


app.set('view engine' , 'ejs');
app.set('views',path.join(__dirname,'views'))
app.use(bodyparser.json());
app.use(bodyparser.urlencoded({extended:true}))
app.use(express.static('public'));

app.get('/' ,(req,res)=>{
    res.sendFile(path.join(__dirname,'views/index.html'));
});

app.get('/cregistration', (req,res) =>{
    res.render('cmanagement/register');
});
app.post('/cregistration',(req,res)=>{
    var name = req.body.U_Name 
   var email =req.body.U_email
  var passwd =req.body.U_password;
  let emailerrormsg = "";
  let passwderrmsg ="";
    if(!re.isValidEmail(email)){
        emailerrormsg ="Invalid email";
        res.render('cmanagement/register',{emailerrormsg});
    }

    if(!re.isValidPasswd(passwd)){
           
        passwderrmsg ="Password must contain atleast : one uppercase,lowercase letters, special characters, numeric ,minimum of length 8"  

            res.render('cmanagement/register',{passwderrmsg});

        
    
    }
    if(emailerrormsg || passwderrmsg){
        return;
    }

    var sql = "INSERT INTO  register (U_Name, U_email,U_password) VALUES(?,?,?)"

    db.query(sql,[name,email,passwd],(err,result) =>{
        if(err){
            console.error('Error in inserting data',err);
            return;
        }
      
        console.log("Inserted Successfully");
        console.log(req.body)
    setTimeout(() =>{
        res.render('cmanagement/login');
        return;
        
    },1000);
        
    });
})

app.get('/clogin',(req,res) =>{
 res.render('cmanagement/login')
});

app.post('/clogin',(req,res) =>{
    var email =req.body.U_email
    var passwd =req.body.U_password;
    let fail = "";
    var query = 'SELECT * FROM register WHERE U_email =? AND U_password =?';
    db.query(query,[email,passwd],(error,result) =>{
        if(error)throw error ;
        if(result.length>0){
            setTimeout(() =>{
            res.render('cmanagement/userdownload');
        },2000);
        }else{
            fail="Login Credentials not found😒"
            console.log("Login Failed")
            setTimeout(() =>{
            res.render('cmanagement/login',{fail})
        },2000);
        }
    })
});
app.get('/pdetails',(req,res)=>{
    res.render('cmanagement/patientdetails')
});

app.post('/precord',(req,res) =>{
    var fname = req.body.First_name;
    var lname = req.body.Last_name;
    var age = req.body.Age;
    var gender = req.body.Gender;
    var aadhar = req.body.Aadhar_no;
    var contact = req.body.contact_number;
    var address = req.body.Address_;
    var sql = "INSERT INTO  beneficiarydetails (First_name,Last_name,Age,Gender,Aadhar_no,contact_number,Address_) VALUES(?,?,?,?,?,?,?)"
db.query(sql, [fname,lname,age,gender,aadhar,contact,address],(error,result) =>{
    if(error){
        console.error('Error in inserting data',error);
        return;
    }
    else{
        console.log("Inserted Successfully")
        res.redirect('./phistory')
        
    }
})
});

app.get('/viewpatientdetails',(req,res) =>{

    db.query('SELECT * FROM beneficiarydetails',(error,result) =>{
        if(error)throw error;
        res.render('cmanagement/viewpatient',{patdetails:result})
    })
    
});
let patdetails=[];
db.query('SELECT * FROM Beneficiarydetails ',(err,result) =>{
    if(err) throw err ;
    patdetails =result;
});
app.get('/search',(req,res) =>{
        const searchquery = req.query.search.toLowerCase().trim();
            const filterData = patdetails.filter(patients =>
                patients.First_name.toLowerCase().trim().includes(searchquery));
            setTimeout( ()=>{
                res.render('cmanagement/viewpatient',{patdetails:filterData})

            },500)
            });
app.get('/phistory',(req,res) =>{
    db.query("SELECT * FROM beneficiarydetails ORDER BY beneficiary_id DESC LIMIT 1 ",(error,result) =>{
        if(error) throw error;
        const lastrecord = result[0];
   

    res.render('cmanagement/pathistory',{lastrecord})
});
});
app.post('/phistory',(req,res)=>{
    var patid = req.body.PATID;
    var q1 =req.body.Q1_ANS;
    var q2 =req.body.Q2_ANS;
    var q3 =req.body.Q3_ANS;
    var q4 =req.body.Q4_ANS;
  var sql = "INSERT INTO patient_history (PATID,Q1_ANS,Q2_ANS,Q3_ANS,Q4_ANS) VALUES(?,?,?,?,?)"
db.query(sql,[patid,q1,q2,q3,q4],(err,result) =>{
    if(err){
      console.log("Error in inserting data",err);
      setTimeout(()=>{
        res.render('cmanagement/pathistory') 
      },2000)
     
    }
    else{
        console.log("Inserted Successfully")
        res.redirect('./vaccinecentre')

    }
})
});

app.get('/vaccinestatus',(req,res) =>{
    db.query("SELECT * FROM beneficiarydetails ORDER BY Beneficiary_id DESC LIMIT 1 ",(error,result) =>{
        if(error) throw error;
        const prevrecord = result[0];
  db.query("SELECT * FROM VACCINE_CENTER ORDER BY CENTER_ID DESC LIMIT 1",(err,result)=>{
    if(err) throw err;
    const prevcenterid = result[0];
    res.render('cmanagement/vaccinestatus',{prevrecord,prevcenterid})
    });
  });
});


app.post('/vaccinestatus',(req,res)=>{
  var patid = req.body.BENEFICIARY_ID;
  var centerid = req.body.CENTER_ID;
  var vaccdate = req.body.VACCINATION_DATE;
  var vaccdose=  req.body.VACCINE_DOSE;
  var vaccstatus =req.body.VACCINATION_STATUS;
  var nextduedate = req.body.NEXT_DOSEDATE;
  var vaccinetype = req.body.VACCINE_TYPE
  const datenull = nextduedate !== undefined && nextduedate !== ''? nextduedate:null;
  

 var sql = "INSERT INTO vaccine_administration(BENEFICIARY_ID,CENTER_ID,VACCINATION_DATE,VACCINE_DOSE,VACCINATION_STATUS,NEXT_DOSEDATE,VACCINE_TYPE) VALUES(?,?,?,?,?,?,?) "
db.query(sql,[patid,centerid,vaccdate,vaccdose,vaccstatus,datenull,vaccinetype],(err,result) =>{
    if(err){
        console.log("Error in inserting data",err);
    
        res.render('cmanagement/vaccinestatus');
    }else{
console.log("Inserted into database");
res.redirect('./viewpatientdetails')
    }
   
});
});


app.get('/vaccinecentre',(req,res) =>{
    db.query("SELECT * FROM beneficiarydetails ORDER BY Beneficiary_id DESC LIMIT 1",(error,result)=>{
    if(error) throw error;
    const lastrecord = result[0];
    
    res.render('cmanagement/vaccinecenter',{lastrecord})
    });
    }); 
    app.post('/vaccinecentre',(req,res) =>{
    var patientid = req.body.PATID;
    var centrename = req.body.CENTER_NAME;
    var centrelocation = req.body.Location;
    var centredivision = req.body.CENTER_DIVISION;
    
    var sql ="INSERT INTO vaccine_center(PATID ,CENTER_NAME,Location,CENTER_DIVISION) VALUES(?,?,?,?)"
    db.query(sql,[patientid,centrename,centrelocation,centredivision],(err,result)=>{
        if(err){
            console.log("Error in inserting data",err);
              res.render('cmanagement/vaccinecenter') 
    
           
          }
          else{
              console.log("Inserted Successfully")  
              res.redirect('./vaccinestatus');
          }   
    });
    
    });

    app.get('/vaccinedetails/:id',(req,res)=>{
        const id = req.params.id;

var sql ="SELECT beneficiarydetails.*,vaccine_center.*,vaccine_administration.* FROM beneficiarydetails INNER JOIN vaccine_center ON beneficiarydetails.beneficiary_id = vaccine_center.PATID INNER JOIN vaccine_administration ON beneficiarydetails.beneficiary_id = vaccine_administration.BENEFICIARY_ID WHERE beneficiarydetails.Beneficiary_id = ?  ";
  db.query(sql,id,(err,result) =>{
    if(err) throw err
    res.render('cmanagement/vaccinationdetails',{vaccinedetail:result})
  })  
    
    });
app.get('/updatevdetails/:id',(req,res)=>{
        const id = req.params.id;
        var sql ="SELECT beneficiarydetails.*,vaccine_center.*,vaccine_administration.* FROM beneficiarydetails INNER JOIN vaccine_center ON beneficiarydetails.beneficiary_id = vaccine_center.PATID INNER JOIN vaccine_administration ON beneficiarydetails.beneficiary_id = vaccine_administration.BENEFICIARY_ID WHERE beneficiarydetails.Beneficiary_id = ?  ";
        db.query(sql,id,(err,result) =>{
          if(err) throw err
          res.render('cmanagement/update',{vaupdate:result})
        })  
          
          });
app.post('/update/:id',(req,res)=>{
    var vaccdate = req.body.VACCINATION_DATE;
  var vaccdose=  req.body.VACCINE_DOSE;
  var vaccstatus =req.body.VACCINATION_STATUS;
  var nextduedate = req.body.NEXT_DOSEDATE;
  var vaccinetype = req.body.VACCINE_TYPE
  const datenull = nextduedate !== undefined && nextduedate !== ''? nextduedate:null;
  const id = req.params.id;
var sql = `UPDATE VACCINE_ADMINISTRATION SET VACCINE_TYPE ='${vaccinetype}',VACCINATION_DATE = '${vaccdate}',VACCINE_DOSE = '${vaccdose}',VACCINATION_STATUS = '${vaccstatus}',NEXT_DOSEDATE =${datenull} where  BENEFICIARY_ID = ?`;
db.query(sql,id,(err,result)=>{
    if(err) throw err;
    console.log("updated table successfully");
    setTimeout(()=>{
        res.redirect(`/updatevdetails/${id}`)

    },1000)
});
});
app.get('/centreupdate/:id',(req,res)=>{
    const id = req.params.id;
    var sql ="SELECT beneficiarydetails.*,vaccine_center.*,vaccine_administration.* FROM beneficiarydetails INNER JOIN vaccine_center ON beneficiarydetails.beneficiary_id = vaccine_center.PATID INNER JOIN vaccine_administration ON beneficiarydetails.beneficiary_id = vaccine_administration.BENEFICIARY_ID WHERE beneficiarydetails.Beneficiary_id = ?  ";
    db.query(sql,id,(err,result) =>{
        if(err) throw err
        res.render('cmanagement/centreupdate',{vcupdate:result})
    })  
        
        });

app.post('/centreupdate/:id',(req,res)=>{
    var centrename = req.body.CENTER_NAME;
    var centrelocation = req.body.Location;
    var centredivision = req.body.CENTER_DIVISION;
    const id = req.params.id;
    var sql = `UPDATE VACCINE_CENTER SET CENTER_NAME ='${centrename}',Location = '${centrelocation}',CENTER_DIVISION = '${centredivision}' where  PATID = ?`;
    db.query(sql,id,(err,result)=>{
        if(err) throw err;
        console.log("updated table successfully");
        setTimeout(()=>{
            res.redirect(`/vaccinedetails/${id}`)
    
        },1000)
    });
    });
app.get('/download/:id',(req,res)=>{
    const id = req.params.id;
    var sql ="SELECT beneficiarydetails.*,vaccine_center.*,vaccine_administration.* FROM beneficiarydetails INNER JOIN vaccine_center ON beneficiarydetails.beneficiary_id = vaccine_center.PATID INNER JOIN vaccine_administration ON beneficiarydetails.beneficiary_id = vaccine_administration.BENEFICIARY_ID WHERE beneficiarydetails.Beneficiary_id = ?  ";
  db.query(sql,id,(err,result) =>{
    if(err) throw err
    res.render('cmanagement/acknowledge',{acknowledgement:result})
  });
    });


    app.get('/admin',(req,res) =>{
        res.render('cmanagement/adminlogin')
       });
       
       app.post('/admin',(req,res) =>{
           var adminid =req.body.Admin_name;
           var passwd =req.body.Admin_passswd;
           let fail = "";
           var query = 'SELECT * FROM admin_ WHERE Admin_name =? AND Admin_passswd =?';
           db.query(query,[adminid,passwd],(error,result) =>{
               if(error)throw error ;
               if(result.length>0){
                   setTimeout(() =>{
                   res.redirect('/pdetails');
               },2000);
               }else{
                   fail="Admin details not found😒"
                   console.log("Admin not Found")
                   setTimeout(() =>{
                   res.render('cmanagement/adminlogin',{fail})
               },2000);
               }
           });
       });
app.post('/userdownload',(req,res)=>{
const id = req.body.Beneficiary_id;
console.log(req.body);
  res.redirect(`/userdownload/${id}`)
});
app.get('/userdownload/:id',(req,res)=>{
const id = req.params.id;

var sql =`SELECT beneficiarydetails.*,vaccine_center.*,vaccine_administration.* FROM beneficiarydetails INNER JOIN vaccine_center ON beneficiarydetails.beneficiary_id = vaccine_center.PATID INNER JOIN vaccine_administration ON beneficiarydetails.beneficiary_id = vaccine_administration.BENEFICIARY_ID WHERE beneficiarydetails.Beneficiary_id = ${id}`;
db.query(sql,(err,result)=>{
if(err) throw err;
  if(result.length > 0 ){
    res.render('cmanagement/userack',{table:result});
  }
  else{
    res.render('cmanagement/userack',{table:null});
  }
});



}); 
app.listen('3000',()=>{
    console.log("listening to port 3000")
});


