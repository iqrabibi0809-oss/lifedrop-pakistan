/* Life Drop Pakistan — professional sign-in + forgot password */
(function(){
  var css=document.createElement('style');
  css.textContent=[
    '.auth-card{max-width:520px!important;margin:0 auto!important;background:#fff;border:1px solid #f3d7dc;border-radius:22px;box-shadow:0 18px 45px rgba(160,10,40,.13);padding:1.6rem!important}',
    '.auth-card .auth-tabs{background:#fdf0f2;border-radius:999px;padding:5px;gap:5px}',
    '.auth-card .auth-tabs button{border:0!important;background:transparent;padding:.75rem;font-size:1rem;transition:.2s}',
    '.auth-card .auth-tabs button[aria-pressed="true"]{background:#c8102e;color:#fff;box-shadow:0 6px 16px rgba(200,16,46,.35)}',
    '.auth-card input[type="email"],.auth-card input[type="password"],.auth-card input[type="text"]{width:100%;padding:.9rem 1rem;border:2px solid #ead9dc;border-radius:14px;font-size:1rem;outline:none;transition:.2s;background:#fffdfd}',
    '.auth-card input:focus{border-color:#c8102e;box-shadow:0 0 0 4px rgba(200,16,46,.12);background:#fff}',
    '.auth-card .f-label{font-weight:800;color:#3a0a12}',
    '.auth-card #auth-submit{padding:1rem!important;font-size:1.05rem;border-radius:14px!important;box-shadow:0 10px 22px rgba(200,16,46,.30)}',
    '.auth-row{display:flex;justify-content:space-between;align-items:center;margin-top:.8rem;gap:1rem;flex-wrap:wrap}',
    '.forgot-link{background:none;border:0;color:#c8102e;font-weight:800;cursor:pointer;padding:.3rem 0;font-size:.95rem;text-decoration:underline;text-underline-offset:3px}',
    '.forgot-link:hover{color:#8f0b21}',
    '.auth-trust{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin-top:1rem;font-size:.85rem;color:#6b4a50;font-weight:700}',
    '.auth-trust span{background:#fdf0f2;border-radius:999px;padding:.35rem .7rem}',
    '@media(max-width:560px){.auth-card{padding:1.15rem!important;border-radius:18px}}'
  ].join('');
  document.head.appendChild(css);

  function ready(fn){ if(document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded',fn); }
  ready(function(){
    var form=document.getElementById('auth-form'); if(!form) return;
    var submit=document.getElementById('auth-submit');
    var fields=document.getElementById('auth-fields'); if(!submit||!fields) return;
    if(document.getElementById('forgot-password')) return;

    var row=document.createElement('div'); row.className='auth-row';
    row.innerHTML='<span style="font-size:.9rem;color:#6b4a50;font-weight:700">🔒 Secure sign-in</span>'+
      '<button type="button" class="forgot-link" id="forgot-password">Forgot password?</button>';
    submit.parentNode.insertBefore(row, submit.nextSibling);

    var trust=document.createElement('div'); trust.className='auth-trust';
    trust.innerHTML='<span>✓ Free forever</span><span>✓ Only you can delete your data</span><span>✓ We never see your password</span>';
    fields.appendChild(trust);

    function msg(ok,text){
      var e=document.getElementById('auth-err'), o=document.getElementById('auth-ok');
      if(e){ e.style.display=ok?'none':'block'; if(!ok) e.textContent=text; }
      if(o){ o.style.display=ok?'block':'none'; if(ok) o.textContent=text; }
    }

    document.getElementById('forgot-password').addEventListener('click',function(){
      var emailEl=document.getElementById('a-email');
      var email=(emailEl&&emailEl.value.trim())||'';
      if(!email){
        email=window.prompt('Enter your registered email address. We will send a password reset link to this email:','')||'';
        email=email.trim();
        if(emailEl&&email) emailEl.value=email;
      }
      if(!email){ msg(false,'Please enter your registered email address first, then tap Forgot password.'); if(emailEl) emailEl.focus(); return; }
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ msg(false,'Please enter a valid email address.'); if(emailEl) emailEl.focus(); return; }
      if(!window.firebase||!firebase.auth){ msg(false,'Sign-in service is loading. Please try again in a few seconds.'); return; }
      var btn=this; btn.disabled=true; btn.textContent='Sending reset link…';
      var actionCodeSettings={
        url:'https://iqrabibi0809-oss.github.io/lifedrop-pakistan/#account',
        handleCodeInApp:false
      };
      function sent(){
        btn.disabled=false; btn.textContent='Forgot password?';
        msg(true,'✅ Password reset link sent to '+email+' from noreply@lifedrop-pakistan.firebaseapp.com. Check Inbox and Spam — if it is in Spam, tap “Not spam” once. Open the link, set a new password, then tap Continue to return to Life Drop and sign in.');
      }
      function failed(err){
        btn.disabled=false; btn.textContent='Forgot password?';
        var c=(err&&err.code)||'';
        if(c.indexOf('user-not-found')!==-1) msg(false,'No account found with this email. Please check the email, or create a free account.');
        else if(c.indexOf('invalid-email')!==-1) msg(false,'Please enter a valid email address.');
        else if(c.indexOf('too-many-requests')!==-1) msg(false,'Too many attempts. Please wait a few minutes and try again.');
        else msg(false,'Could not send reset link. Please check your internet and try again.');
      }
      firebase.auth().sendPasswordResetEmail(email,actionCodeSettings).then(sent).catch(function(err){
        var c=(err&&err.code)||'';
        if(c.indexOf('unauthorized-continue-uri')!==-1||c.indexOf('invalid-continue-uri')!==-1){
          firebase.auth().sendPasswordResetEmail(email).then(sent).catch(failed);
        }else failed(err);
      });
    });
  });
})();

/* Reset link landing: show New Password card on Life Drop */
(function(){
  var q=new URLSearchParams(location.search);
  var mode=q.get('mode'), code=q.get('oobCode');
  if(mode!=='resetPassword'||!code) return;
  function show(){
    var wrap=document.createElement('div');
    wrap.id='reset-card-wrap';
    wrap.style.cssText='position:fixed;inset:0;background:rgba(40,0,10,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:1rem';
    wrap.innerHTML='<div style="background:#fff;max-width:440px;width:100%;border-radius:22px;padding:1.7rem;box-shadow:0 25px 60px rgba(0,0,0,.35);font-family:inherit">'+
      '<div style="text-align:center;font-size:2rem">🩸</div>'+
      '<h2 style="text-align:center;margin:.3rem 0;color:#3a0a12">Set New Password</h2>'+
      '<p style="text-align:center;color:#6b4a50;margin:.2rem 0 1.2rem" id="reset-email-note">Enter your new password below.</p>'+
      '<label style="font-weight:800;color:#3a0a12">New Password *</label>'+
      '<input type="password" id="reset-new" placeholder="At least 6 characters" autocomplete="new-password" style="width:100%;padding:.9rem 1rem;border:2px solid #ead9dc;border-radius:14px;font-size:1rem;margin:.35rem 0 1rem;box-sizing:border-box">'+
      '<label style="font-weight:800;color:#3a0a12">Repeat New Password *</label>'+
      '<input type="password" id="reset-repeat" placeholder="Enter same password again" autocomplete="new-password" style="width:100%;padding:.9rem 1rem;border:2px solid #ead9dc;border-radius:14px;font-size:1rem;margin:.35rem 0 1rem;box-sizing:border-box">'+
      '<div id="reset-msg" role="alert" style="display:none;margin-bottom:1rem;font-weight:700"></div>'+
      '<button id="reset-save" style="width:100%;padding:1rem;border:0;border-radius:14px;background:#c8102e;color:#fff;font-size:1.05rem;font-weight:800;cursor:pointer">Save New Password</button>'+
      '<button id="reset-close" style="width:100%;padding:.8rem;border:0;background:none;color:#6b4a50;font-weight:700;cursor:pointer;margin-top:.4rem">Cancel</button></div>';
    document.body.appendChild(wrap);
    function msg(ok,t){var m=document.getElementById('reset-msg');m.style.display='block';m.style.color=ok?'#087f3f':'#c8102e';m.textContent=t;}
    document.getElementById('reset-close').onclick=function(){wrap.remove();history.replaceState({},'',location.pathname);};
    if(window.firebase&&firebase.auth){
      firebase.auth().verifyPasswordResetCode(code).then(function(email){
        document.getElementById('reset-email-note').textContent='For account: '+email;
      }).catch(function(){msg(false,'This reset link is expired or already used. Please tap Forgot password again to get a new link.');});
    }
    document.getElementById('reset-save').onclick=function(){
      var a=document.getElementById('reset-new').value,b=document.getElementById('reset-repeat').value,btn=this;
      if(a.length<6){msg(false,'Password is too short — use at least 6 characters.');return;}
      if(a!==b){msg(false,'Passwords do not match. Please enter same password in both boxes.');return;}
      btn.disabled=true;btn.textContent='Saving…';
      firebase.auth().confirmPasswordReset(code,a).then(function(){
        msg(true,'✅ Password saved successfully! Now sign in with your new password.');
        btn.textContent='Saved ✓';
        setTimeout(function(){wrap.remove();history.replaceState({},'',location.pathname+'#account');var s=document.getElementById('account');if(s)s.scrollIntoView({behavior:'smooth'});},1800);
      }).catch(function(e){
        btn.disabled=false;btn.textContent='Save New Password';
        var c=(e&&e.code)||'';
        if(c.indexOf('expired')!==-1||c.indexOf('invalid-action')!==-1)msg(false,'This reset link is expired or already used. Please tap Forgot password again.');
        else if(c.indexOf('weak')!==-1)msg(false,'Password is too short — use at least 6 characters.');
        else msg(false,'Could not save password. Please try again.');
      });
    };
  }
  if(document.readyState!=='loading')show();else document.addEventListener('DOMContentLoaded',show);
})();
