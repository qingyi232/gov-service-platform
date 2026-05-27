// 办事服务页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const serviceList = document.getElementById('serviceList');
    const modal = document.getElementById('serviceModal');
    const closeBtn = modal.querySelector('.close');

    // 标签切换
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const type = this.dataset.type;
            loadServices(type);
        });
    });

    // 检查URL参数，自动选择对应标签
    var urlParams = new URLSearchParams(window.location.search);
    var initialType = urlParams.get('type') || 'personal';
    
    tabBtns.forEach(function(btn) {
        if (btn.dataset.type === initialType) {
            tabBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
        }
    });
    
    loadServices(initialType);

    var detailId = urlParams.get('detail');
    if (detailId) {
        showServiceDetail(parseInt(detailId));
    }

    // 关闭模态框
    closeBtn.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });
});

// 加载服务列表
function loadServices(type) {
    const serviceList = document.getElementById('serviceList');
    
    fetch(`api/get_services.php?type=${type}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const services = data.data.services || [];
                let html = '';
                if (services.length === 0) {
                    html = '<p style="text-align:center;color:#999;padding:40px 0;">暂无服务数据</p>';
                } else {
                    services.forEach(service => {
                        html += `
                            <div class="service-card">
                                <h3>${service.name}</h3>
                                <p>${service.description}</p>
                                <button class="btn-primary" onclick="showServiceDetail(${service.id})">查看详情</button>
                            </div>
                        `;
                    });
                }
                serviceList.innerHTML = html;
            } else {
                serviceList.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;">加载失败，请稍后重试</p>';
            }
        })
        .catch(error => {
            console.error('加载服务失败:', error);
            serviceList.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;">加载失败，请稍后重试</p>';
        });
}

// 显示服务详情
function showServiceDetail(serviceId) {
    fetch(`api/get_service_detail.php?id=${serviceId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const service = data.data.service;
                document.getElementById('modalTitle').textContent = service.name;
                document.getElementById('conditions').textContent = service.conditions;
                
                let materialsHtml = '';
                if (service.materials && Array.isArray(service.materials)) {
                    service.materials.forEach(m => {
                        materialsHtml += `<li>${m}</li>`;
                    });
                }
                document.getElementById('materials').innerHTML = materialsHtml;
                
                let processHtml = '';
                if (service.process && Array.isArray(service.process)) {
                    service.process.forEach(p => {
                        processHtml += `<li>${p}</li>`;
                    });
                }
                document.getElementById('process').innerHTML = processHtml;
                
                document.getElementById('timeLimit').textContent = service.time_limit;
                
                // 添加提交工单按钮
                const applyBtn = document.getElementById('applyBtn');
                if (applyBtn) {
                    applyBtn.onclick = function() {
                        submitOrder(service.id, service.name);
                    };
                }
                
                document.getElementById('serviceModal').style.display = 'block';
            }
        })
        .catch(error => console.error('加载详情失败:', error));
}

// 打开工单提交表单
function submitOrder(serviceId, serviceName) {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
        alert('请先登录');
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('formServiceId').value = serviceId;
    document.getElementById('formServiceName').value = serviceName;
    document.getElementById('orderFormTitle').textContent = '申请办理：' + serviceName;

    const user = JSON.parse(userInfo);
    document.getElementById('formContact').value = user.real_name || '';
    document.getElementById('formPhone').value = user.phone || '';
    document.getElementById('formAddress').value = user.address || '';

    const materialsEl = document.getElementById('materials');
    const materialsItems = materialsEl ? materialsEl.querySelectorAll('li') : [];
    const checklistEl = document.getElementById('formMaterialsList');
    let checklistHtml = '';
    materialsItems.forEach(function(li, idx) {
        checklistHtml += '<label class="material-check-item"><input type="checkbox" name="material_check" value="' + li.textContent + '"> ' + li.textContent + '</label>';
    });
    checklistEl.innerHTML = checklistHtml || '<p style="color:#999;">暂无材料要求</p>';

    document.getElementById('formMaterialsText').value = '';
    document.getElementById('formRemark').value = '';

    document.getElementById('serviceModal').style.display = 'none';
    document.getElementById('orderFormModal').style.display = 'block';
}

// 实际提交工单
function doSubmitOrder(serviceId, serviceName, contact, phone, address, materials, remark) {
    const formData = new FormData();
    formData.append('item_id', serviceId);
    formData.append('materials', materials);
    formData.append('remark', remark);
    formData.append('contact', contact);
    formData.append('phone', phone);
    formData.append('address', address);

    fetch('api/submit_order.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('工单提交成功！工单号：' + data.data.order_number);
            document.getElementById('orderFormModal').style.display = 'none';
            window.location.href = 'order_detail.html?order_number=' + data.data.order_number;
        } else {
            alert('提交失败：' + data.message);
        }
    })
    .catch(error => {
        console.error('提交失败:', error);
        alert('提交失败，请稍后重试');
    });
}

// 关闭模态框 & 工单表单事件
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('serviceModal');
    if (modal) {
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                modal.style.display = 'none';
            });
        }
        window.addEventListener('click', function(e) {
            if (e.target === modal) modal.style.display = 'none';
        });
    }

    var orderFormModal = document.getElementById('orderFormModal');
    if (orderFormModal) {
        var orderFormClose = document.getElementById('orderFormClose');
        if (orderFormClose) {
            orderFormClose.addEventListener('click', function() {
                orderFormModal.style.display = 'none';
            });
        }
        var backBtn = document.getElementById('backToDetailBtn');
        if (backBtn) {
            backBtn.addEventListener('click', function() {
                orderFormModal.style.display = 'none';
                document.getElementById('serviceModal').style.display = 'block';
            });
        }
        window.addEventListener('click', function(e) {
            if (e.target === orderFormModal) orderFormModal.style.display = 'none';
        });

        var orderForm = document.getElementById('orderSubmitForm');
        if (orderForm) {
            orderForm.addEventListener('submit', function(e) {
                e.preventDefault();
                var serviceId = document.getElementById('formServiceId').value;
                var serviceName = document.getElementById('formServiceName').value;
                var contact = document.getElementById('formContact').value.trim();
                var phone = document.getElementById('formPhone').value.trim();
                var address = document.getElementById('formAddress').value.trim();
                var materialsText = document.getElementById('formMaterialsText').value.trim();
                var remark = document.getElementById('formRemark').value.trim();

                if (!contact) { alert('请输入联系人姓名'); return; }
                if (!phone) { alert('请输入联系电话'); return; }

                var checkedMaterials = [];
                document.querySelectorAll('input[name="material_check"]:checked').forEach(function(cb) {
                    checkedMaterials.push(cb.value);
                });
                var materialsInfo = checkedMaterials.length > 0 ? '已备材料：' + checkedMaterials.join('、') : '';
                if (materialsText) materialsInfo += (materialsInfo ? '；' : '') + materialsText;
                if (!materialsInfo) materialsInfo = '待上传';

                var fullRemark = '联系人：' + contact + '，电话：' + phone;
                if (address) fullRemark += '，地址：' + address;
                if (remark) fullRemark += '。' + remark;

                doSubmitOrder(serviceId, serviceName, contact, phone, address, materialsInfo, fullRemark);
            });
        }
    }
});
