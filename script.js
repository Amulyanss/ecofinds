// EcoFinds - Full app JS: auth, products, cart, purchases (localStorage-based)
// Safe for demo/hackathon. Replace storage with backend later.

(function(){
  'use strict';
  // helpers
  const qs = s => document.querySelector(s);
  const qsa = s => document.querySelectorAll(s);
  function uid(prefix='id'){return prefix+Math.random().toString(36).slice(2,9)}

  // localStorage keys
  const K_USERS = 'eco_users';
  const K_CURRENT = 'eco_currentUser';
  const K_PRODUCTS = 'eco_products';
  const K_CART = 'eco_cart';
  const K_PURCHASES = 'eco_purchases';
  const DEMO_FLAG = 'eco_demo_loaded_v1';

  // get/set helpers
  function getJSON(k){const r = localStorage.getItem(k); return r?JSON.parse(r):null}
  function setJSON(k,v){localStorage.setItem(k,JSON.stringify(v))}
  function getUsers(){return getJSON(K_USERS) || {}}
  function getCurrentUserEmail(){return localStorage.getItem(K_CURRENT)}
  function getCurrentUser(){const e = getCurrentUserEmail(); if(!e) return null; return getUsers()[e] || null}
  function setCurrentUser(email){ if(email) localStorage.setItem(K_CURRENT,email); else localStorage.removeItem(K_CURRENT) }

  // init demo products once
  function ensureDemoProducts(){
    if(localStorage.getItem(DEMO_FLAG)) return;
    const demo = [
      {id:uid('p'),title:"Vintage Table Lamp",category:"Home",price:450,description:"Brass lamp in working condition. Minor scratches. Well-cared for.",condition:"Good",age:"5 years",image:"assets/placeholder1.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Solid Wood Chair",category:"Furniture",price:1200,description:"Sturdy wooden chair, slight wear on legs. Very durable.",condition:"Fair",age:"7 years",image:"assets/placeholder2.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Mountain Bike (21-speed)",category:"Sports",price:5200,description:"Used regularly; recent tune-up. Tires 70% life.",condition:"Good",age:"3 years",image:"assets/placeholder3.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Classic Vinyl Set (10 LPs)",category:"Music",price:900,description:"Collectible records, good condition, stored in sleeves.",condition:"Very Good",age:"20 years",image:"assets/placeholder4.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Kids Study Table",category:"Kids",price:800,description:"Perfect for small rooms; one drawer slightly loose.",condition:"Good",age:"2 years",image:"assets/placeholder5.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Thermos Flask (1L)",category:"Kitchen",price:250,description:"Keeps liquids hot. Exterior has small dents.",condition:"Fair",age:"4 years",image:"assets/placeholder6.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Retro Wristwatch",category:"Accessories",price:1500,description:"Mechanical watch, recently serviced. Leather strap replaced.",condition:"Excellent",age:"10 years",image:"assets/placeholder7.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Floor Rug (120x180cm)",category:"Home",price:1100,description:"Warm tones, some fading on one edge, cleaned professionally.",condition:"Good",age:"6 years",image:"assets/placeholder8.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Electric Keyboard (61 keys)",category:"Music",price:3400,description:"Fully functional, includes stand and adapter.",condition:"Very Good",age:"4 years",image:"assets/placeholder9.jpg",ownerEmail:"demo@ecofinds.local"},
      {id:uid('p'),title:"Gaming Chair",category:"Furniture",price:2900,description:"Comfortable ergonomic chair, one armrest scuffed.",condition:"Good",age:"2 years",image:"assets/placeholder10.jpg",ownerEmail:"demo@ecofinds.local"}
    ];
    setJSON(K_PRODUCTS, demo);
    localStorage.setItem(DEMO_FLAG,'1');
  }

  // products accessor
  function getProducts(){ return getJSON(K_PRODUCTS) || [] }
  function setProducts(arr){ setJSON(K_PRODUCTS,arr) }

  // cart
  function getCart(){ return getJSON(K_CART) || [] }
  function setCart(arr){ setJSON(K_CART,arr) }

  // purchases
  function getPurchases(){ return getJSON(K_PURCHASES) || [] }
  function setPurchases(arr){ setJSON(K_PURCHASES,arr) }

  // header update
  function updateHeader(){
    const nav = document.getElementById('mainNav');
    if(!nav) return;
    const user = getCurrentUser();
    qsa('[data-require-login]').forEach(el=> el.style.display = user? 'inline-flex':'none');
    qsa('[data-require-logout]').forEach(el=> el.style.display = user? 'none':'inline-flex');
    // greeting
    if(user){
      if(!nav.querySelector('.greeting')){
        const chip = document.createElement('span');
        chip.className='greeting';
        chip.style.padding='.4rem .7rem';
        chip.style.borderRadius='999px';
        chip.style.border='1px solid rgba(0,0,0,0.06)';
        chip.style.marginRight='6px';
        chip.textContent = `Hi, ${user.username}`;
        nav.insertBefore(chip, nav.firstChild.nextSibling);
      } else {
        nav.querySelector('.greeting').textContent = `Hi, ${user.username}`;
      }
    } else {
      const g = nav.querySelector('.greeting');
      if(g) g.remove();
    }
  }

  // auth forms
  function initSignup(){
    const f = document.getElementById('signupForm');
    if(!f) return;
    f.addEventListener('submit', e=>{
      e.preventDefault();
      const username = document.getElementById('signupUsername').value.trim();
      const email = document.getElementById('signupEmail').value.trim().toLowerCase();
      const password = document.getElementById('signupPassword').value;
      if(!email || !password){ alert('Please fill all fields'); return; }
      const users = getUsers();
      if(users[email]){ alert('Account exists. Try logging in.'); return; }
      users[email] = {email, username, password};
      setJSON(K_USERS, users);
      setCurrentUser(email);
      alert('Account created. You are logged in.');
      location.href = 'index.html';
    });
  }
  function initLogin(){
    const f = document.getElementById('loginForm');
    if(!f) return;
    f.addEventListener('submit', e=>{
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;
      const users = getUsers();
      const u = users[email];
      if(!u || u.password !== password){ alert('Invalid email/password'); return; }
      setCurrentUser(email);
      alert('Logged in');
      location.href = 'index.html';
    });
  }

  // logout button(s)
  function initLogout(){
    const b = document.getElementById('logoutBtn');
    if(!b) return;
    b.addEventListener('click', ()=>{
      setCurrentUser(null);
      alert('Logged out');
      updateHeader();
      location.href = 'index.html';
    });
  }

  // render product cards into container
  function renderProducts(container, products){
    if(!container) return;
    container.innerHTML = '';
    products.forEach(p=>{
      const art = document.createElement('article');
      art.className='product-card';
      art.innerHTML = `
        <img src="${p.image||'assets/placeholder.png'}" alt="${p.title}" />
        <div class="pc-body">
          <h3>${p.title}</h3>
          <p class="muted">${p.category} • ${p.condition} • ${p.age}</p>
          <p class="price">₹${p.price}</p>
          <div class="pc-actions">
            <button class="btn btn-primary add-to-cart" data-id="${p.id}">Add to Cart</button>
            <a class="btn btn-ghost view-btn" href="product.html?id=${p.id}">View</a>
          </div>
        </div>`;
      container.appendChild(art);
    });
  }

  // homepage feed init
  function initFeed(){
    const container = document.getElementById('productsGrid');
    if(!container) return;
    const products = getProducts();
    renderProducts(container, products);
    // wire add-to-cart
    container.addEventListener('click', (e)=>{
      const btn = e.target.closest('.add-to-cart');
      if(!btn) return;
      const id = btn.dataset.id;
      const prod = getProducts().find(x=>x.id===id);
      if(!prod){ alert('Product not found'); return; }
      const cart = getCart();
      cart.push({ id:prod.id, qty:1, title:prod.title, price:prod.price, image:prod.image });
      setCart(cart);
      alert('Added to cart');
      location.href = 'cart.html';
    });
  }

  // product detail page
  function initProductDetail(){
    const el = document.getElementById('productDetailRoot');
    if(!el) return;
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if(!id){ el.innerHTML='<p>Product id missing</p>'; return; }
    const prod = getProducts().find(p=>p.id===id);
    if(!prod){ el.innerHTML='<p>Product not found</p>'; return; }
    el.innerHTML = `
      <div class="product-hero container">
        <img src="${prod.image||'assets/placeholder.png'}" alt="${prod.title}" />
        <div class="meta">
          <h2>${prod.title}</h2>
          <p class="muted">${prod.category} • ${prod.condition} • ${prod.age}</p>
          <p class="price">₹${prod.price}</p>
          <p class="muted" style="margin-top:.6rem">${prod.description}</p>
          <div style="margin-top:1rem;display:flex;gap:.5rem">
            <button class="btn btn-primary" id="pdAddCart">Add to Cart</button>
            <a class="btn btn-ghost" href="add-product.html?edit=${prod.id}" id="editLink" style="display:none">Edit</a>
            <button class="btn btn-ghost" id="deleteBtn" style="display:none">Delete</button>
          </div>
        </div>
      </div>
    `;
    // show edit/delete if owner
    const user = getCurrentUser();
    if(user && user.email === prod.ownerEmail){
      const edit = document.getElementById('editLink');
      const del = document.getElementById('deleteBtn');
      if(edit) edit.style.display='inline-flex';
      if(del) del.style.display='inline-flex';
      del.addEventListener('click', ()=>{
        if(!confirm('Delete this listing?')) return;
        const arr = getProducts().filter(p=>p.id!==prod.id);
        setProducts(arr);
        alert('Deleted');
        location.href = 'index.html';
      });
    }
    // add to cart
    const add = document.getElementById('pdAddCart');
    add.addEventListener('click', ()=>{
      const cart = getCart();
      cart.push({ id:prod.id, qty:1, title:prod.title, price:prod.price, image:prod.image });
      setCart(cart);
      alert('Added to cart');
      location.href = 'cart.html';
    });
  }

  // add-product page (create/edit)
  function initAddProduct(){
    const f = document.getElementById('addProductForm');
    if(!f) return;
    const params = new URLSearchParams(location.search);
    const editId = params.get('edit');
    const titleIn = document.getElementById('prodTitle');
    const catIn = document.getElementById('prodCategory');
    const priceIn = document.getElementById('prodPrice');
    const descIn = document.getElementById('prodDesc');
    const condIn = document.getElementById('prodCondition');
    const ageIn = document.getElementById('prodAge');
    const imgIn = document.getElementById('prodImage');

    if(editId){
      const prod = getProducts().find(p=>p.id===editId);
      if(prod){
        titleIn.value = prod.title;
        catIn.value = prod.category;
        priceIn.value = prod.price;
        descIn.value = prod.description;
        condIn.value = prod.condition;
        ageIn.value = prod.age;
        imgIn.value = prod.image || '';
      }
    }

    f.addEventListener('submit', e=>{
      e.preventDefault();
      const user = getCurrentUser();
      if(!user){ alert('You must be logged in to add a product'); location.href='login.html'; return; }
      const product = {
        id: editId || uid('p'),
        title: titleIn.value.trim(),
        category: catIn.value.trim() || 'Misc',
        price: Number(priceIn.value) || 0,
        description: descIn.value.trim(),
        condition: condIn.value.trim() || 'Good',
        age: ageIn.value.trim() || 'Unknown',
        image: imgIn.value.trim() || 'assets/placeholder.png',
        ownerEmail: user.email
      };
      const arr = getProducts();
      if(editId){
        const idx = arr.findIndex(p=>p.id===editId);
        if(idx>=0) arr[idx] = product;
      } else {
        arr.unshift(product);
      }
      setProducts(arr);
      alert('Product saved');
      location.href = 'index.html';
    });
  }

  // dashboard: edit profile & manage listings
  function initDashboard(){
    const root = document.getElementById('dashboardRoot');
    if(!root) return;
    const user = getCurrentUser();
    if(!user){ root.innerHTML = '<p>Please login to view your dashboard.</p>'; return; }
    root.innerHTML = `
      <div class="card">
        <h2>${user.username}</h2>
        <p class="muted">${user.email}</p>
        <form id="profileForm" class="form" style="margin-top:1rem">
          <label><span>Display name</span><input id="dashUsername" value="${user.username||''}"></label>
          <label><span>Password</span><input id="dashPassword" placeholder="Leave empty to keep current"></label>
          <button class="btn btn-primary" id="saveProfile">Save</button>
        </form>
      </div>
      <h3 style="margin-top:1rem">Your listings</h3>
      <div id="myListings" class="list"></div>
    `;
    // profile save
    document.getElementById('saveProfile').addEventListener('click', (e)=>{
      e.preventDefault();
      const un = document.getElementById('dashUsername').value.trim();
      const pw = document.getElementById('dashPassword').value;
      const users = getUsers();
      const u = users[user.email];
      if(un) u.username = un;
      if(pw) u.password = pw;
      users[user.email] = u;
      setJSON(K_USERS, users);
      alert('Saved');
      updateHeader();
      initDashboard(); // re-render
    });
    // listings
    const all = getProducts().filter(p=>p.ownerEmail === user.email);
    const list = document.getElementById('myListings');
    list.innerHTML = '';
    all.forEach(p=>{
      const el = document.createElement('div');
      el.className='list-item';
      el.innerHTML = `<img src="${p.image||'assets/placeholder.png'}"><div style="flex:1"><strong>${p.title}</strong><div class="muted">${p.category} • ₹${p.price}</div></div>
      <div style="display:flex;gap:.4rem"><a class="btn btn-ghost" href="add-product.html?edit=${p.id}">Edit</a><button class="btn btn-ghost del" data-id="${p.id}">Delete</button></div>`;
      list.appendChild(el);
    });
    list.addEventListener('click', (e)=>{
      const d = e.target.closest('.del');
      if(!d) return;
      if(!confirm('Delete listing?')) return;
      const id = d.dataset.id;
      const arr = getProducts().filter(p=>p.id!==id);
      setProducts(arr);
      initDashboard();
    });
  }

  // cart page
  function initCart(){
    const root = document.getElementById('cartRoot');
    if(!root) return;
    const cart = getCart();
    if(cart.length===0){ root.innerHTML='<p>Your cart is empty.</p>'; return; }
    root.innerHTML = `<div class="card"><h3>Cart</h3><div id="cartList"></div><div style="margin-top:1rem;text-align:right"><button class="btn btn-primary" id="checkoutBtn">Checkout</button></div></div>`;
    const list = document.getElementById('cartList');
    list.innerHTML='';
    cart.forEach((c, i)=>{
      const el = document.createElement('div');
      el.className='list-item';
      el.innerHTML = `<img src="${c.image||'assets/placeholder.png'}"><div style="flex:1"><strong>${c.title}</strong><div class="muted">₹${c.price}</div></div><div style="display:flex;gap:.4rem"><button class="btn btn-ghost remove" data-i="${i}">Remove</button></div>`;
      list.appendChild(el);
    });
    list.addEventListener('click',(e)=>{
      const r = e.target.closest('.remove');
      if(!r) return;
      const i = Number(r.dataset.i);
      cart.splice(i,1);
      setCart(cart);
      initCart();
    });
    document.getElementById('checkoutBtn').addEventListener('click', ()=>{
      const user = getCurrentUser();
      if(!user){ if(confirm('You must login to checkout. Go to login?')) location.href='login.html'; return; }
      const purchases = getPurchases();
      const order = { id: uid('o'), date: new Date().toISOString(), items: cart.slice(), user: user.email };
      purchases.push(order);
      setPurchases(purchases);
      setCart([]);
      alert('Checkout complete!');
      location.href = 'purchases.html';
    });
  }

  // purchases page
  function initPurchases(){
    const root = document.getElementById('purchasesRoot');
    if(!root) return;
    const user = getCurrentUser();
    if(!user){ root.innerHTML='<p>Please login to view purchases.</p>'; return; }
    const purchases = getPurchases().filter(o=>o.user===user.email);
    if(purchases.length===0){ root.innerHTML='<p>No purchases yet.</p>'; return; }
    root.innerHTML = purchases.map(o=>{
      const items = o.items.map(it=>`<div class="list-item" style="margin-top:.5rem"><img src="${it.image||'assets/placeholder.png'}"><div style="flex:1"><strong>${it.title}</strong><div class="muted">₹${it.price}</div></div></div>`).join('');
      return `<div class="card"><strong>Order ${o.id}</strong><div class="muted">Date: ${new Date(o.date).toLocaleString()}</div>${items}</div>`;
    }).join('');
  }

  // search & filter on home
  function initSearchFilter(){
    const input = document.getElementById('homeSearch');
    const cat = document.getElementById('homeCategory');
    const btn = document.getElementById('homeFilterBtn');
    if(!input || !cat || !btn) return;
    btn.addEventListener('click', ()=>{
      const q = input.value.trim().toLowerCase();
      const catv = cat.value;
      let arr = getProducts();
      if(catv && catv!=='All') arr = arr.filter(p=>p.category===catv);
      if(q) arr = arr.filter(p=> p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
      const container = document.getElementById('productsGrid');
      renderProducts(container, arr);
    });
  }

  // on DOMContent loaded - initialize relevant modules
  document.addEventListener('DOMContentLoaded', ()=>{
    ensureDemoProducts();
    updateHeader();
    initSignup();
    initLogin();
    initLogout();
    initFeed();
    initProductDetail();
    initAddProduct();
    initDashboard();
    initCart();
    initPurchases();
    initSearchFilter();
  });

})();