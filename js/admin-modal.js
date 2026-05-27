// 模态框管理
let currentEditType = '';
let currentEditId = 0;
let currentAction = 'edit'; // 'add' or 'edit'

// 打开模态框
function openModal(title, content) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = content;
    document.getElementById('editModal').classList.add('show');
}

// 关闭模态框
function closeModal() {
    document.getElementById('editModal').classList.remove('show');
    currentEditType = '';
    currentEditId = 0;
    currentAction = 'edit';
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeModal();
    }
}

// 保存模态框数据 - 统一路由
function saveModalData() {
    if (currentAction === 'add') {
        switch(currentEditType) {
            case 'policy': saveAddPolicy(); break;
            case 'service': saveAddService(); break;
            case 'staff': saveAddStaff(); break;
            case 'role': saveAddRole(); break;
            case 'notice': saveAddNotice(); break;
            default: alert('未知的添加类型');
        }
    } else {
        switch(currentEditType) {
            case 'user': saveUserEdit(); break;
            case 'policy': savePolicyEdit(); break;
            case 'service': saveServiceEdit(); break;
            case 'staff': saveStaffEdit(); break;
            case 'role': saveRoleEdit(); break;
            case 'notice': saveNoticeEdit(); break;
            case 'order': saveOrderProcess(); break;
            default: alert('未知的编辑类型');
        }
    }
}

// 编辑用户
function editUserModal(id) {
    currentEditType = 'user';
    currentEditId = id;
    currentAction = 'edit';
    
    // 获取用户数据
    fetch(`../api/admin_get_users.php?id=${id}`)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.data.user) {
                const user = data.data.user;
                const formHtml = `
                    <form id="editForm">
                        <div class="form-group">
                            <label>姓名：</label>
                            <input type="text" id="real_name" value="${user.real_name}" required>
                        </div>
                        <div class="form-group">
                            <label>手机号：</label>
                            <input type="text" id="phone" value="${user.phone}" required>
                        </div>
                        <div class="form-group">
                            <label>用户类型：</label>
                            <select id="user_type">
                                <option value="resident" ${user.user_type === 'resident' ? 'selected' : ''}>居民</option>
                                <option value="enterprise" ${user.user_type === 'enterprise' ? 'selected' : ''}>企业</option>
                                <option value="individual" ${user.user_type === 'individual' ? 'selected' : ''}>个体工商户</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>所在村落：</label>
                            <input type="text" id="village" value="${user.village || ''}">
                        </div>
                        <div class="form-group">
                            <label>状态：</label>
                            <select id="status">
                                <option value="1" ${user.status == 1 ? 'selected' : ''}>启用</option>
                                <option value="0" ${user.status == 0 ? 'selected' : ''}>禁用</option>
                            </select>
                        </div>
                    </form>
                `;
                openModal('编辑用户', formHtml);
            }
        })
        .catch(error => {
            alert('获取用户信息失败：' + error);
        });
}

function saveUserEdit() {
    const formData = new FormData();
    formData.append('id', currentEditId);
    formData.append('real_name', document.getElementById('real_name').value);
    formData.append('phone', document.getElementById('phone').value);
    formData.append('user_type', document.getElementById('user_type').value);
    formData.append('village', document.getElementById('village').value);
    formData.append('status', document.getElementById('status').value);
    
    fetch('../api/admin_update_user.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('保存成功');
            closeModal();
            loadUsersManagement();
        } else {
            alert('保存失败：' + data.message);
        }
    })
    .catch(error => {
        alert('保存失败：' + error);
    });
}

// 编辑政策
function editPolicyModal(id) {
    currentEditType = 'policy';
    currentEditId = id;
    currentAction = 'edit';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>政策标题：</label>
                <input type="text" id="title" placeholder="请输入政策标题" required>
            </div>
            <div class="form-group">
                <label>政策分类：</label>
                <select id="category">
                    <option value="agriculture">涉农政策</option>
                    <option value="tourism">文旅政策</option>
                    <option value="business">营商政策</option>
                    <option value="livelihood">民生政策</option>
                    <option value="other">其他政策</option>
                </select>
            </div>
            <div class="form-group">
                <label>发布部门：</label>
                <input type="text" id="department" placeholder="请输入发布部门">
            </div>
            <div class="form-group">
                <label>政策摘要：</label>
                <textarea id="summary" placeholder="请输入政策摘要"></textarea>
            </div>
            <div class="form-group">
                <label>状态：</label>
                <select id="status">
                    <option value="1">已发布</option>
                    <option value="0">草稿</option>
                </select>
            </div>
        </form>
    `;
    openModal('编辑政策', formHtml);
}

function savePolicyEdit() {
    const formData = new FormData();
    formData.append('id', currentEditId);
    formData.append('title', document.getElementById('title').value);
    formData.append('category', document.getElementById('category').value);
    formData.append('department', document.getElementById('department').value);
    formData.append('summary', document.getElementById('summary').value);
    formData.append('status', document.getElementById('status').value);
    
    fetch('../api/admin_update_policy.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('保存成功');
            closeModal();
            loadPoliciesManagement();
        } else {
            alert('保存失败：' + data.message);
        }
    })
    .catch(error => {
        alert('保存失败：' + error);
    });
}

// 编辑政务事项
function editServiceModal(id) {
    currentEditType = 'service';
    currentEditId = id;
    currentAction = 'edit';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>事项名称：</label>
                <input type="text" id="item_name" placeholder="请输入事项名称" required>
            </div>
            <div class="form-group">
                <label>事项类型：</label>
                <select id="item_type">
                    <option value="personal">个人办事</option>
                    <option value="enterprise">企业办事</option>
                    <option value="livelihood">民生服务</option>
                </select>
            </div>
            <div class="form-group">
                <label>办理部门：</label>
                <input type="text" id="department" placeholder="请输入办理部门">
            </div>
            <div class="form-group">
                <label>办理时限：</label>
                <input type="text" id="time_limit" placeholder="例如：5个工作日">
            </div>
            <div class="form-group">
                <label>状态：</label>
                <select id="status">
                    <option value="1">启用</option>
                    <option value="0">禁用</option>
                </select>
            </div>
        </form>
    `;
    openModal('编辑政务事项', formHtml);
}

function saveServiceEdit() {
    const formData = new FormData();
    formData.append('id', currentEditId);
    formData.append('item_name', document.getElementById('item_name').value);
    formData.append('item_type', document.getElementById('item_type').value);
    formData.append('department', document.getElementById('department').value);
    formData.append('time_limit', document.getElementById('time_limit').value);
    formData.append('status', document.getElementById('status').value);
    
    fetch('../api/admin_update_service.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('保存成功');
            closeModal();
            loadServicesManagement();
        } else {
            alert('保存失败：' + data.message);
        }
    })
    .catch(error => {
        alert('保存失败：' + error);
    });
}

// 编辑工作人员
function editStaffModal(id) {
    currentEditType = 'staff';
    currentEditId = id;
    currentAction = 'edit';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>姓名：</label>
                <input type="text" id="real_name" placeholder="请输入姓名" required>
            </div>
            <div class="form-group">
                <label>部门：</label>
                <input type="text" id="department" placeholder="请输入部门">
            </div>
            <div class="form-group">
                <label>职位：</label>
                <input type="text" id="position" placeholder="请输入职位">
            </div>
            <div class="form-group">
                <label>联系电话：</label>
                <input type="text" id="phone" placeholder="请输入联系电话">
            </div>
            <div class="form-group">
                <label>状态：</label>
                <select id="status">
                    <option value="1">正常</option>
                    <option value="0">禁用</option>
                </select>
            </div>
        </form>
    `;
    openModal('编辑工作人员', formHtml);
}

function saveStaffEdit() {
    const formData = new FormData();
    formData.append('id', currentEditId);
    formData.append('real_name', document.getElementById('real_name').value);
    formData.append('department', document.getElementById('department').value);
    formData.append('position', document.getElementById('position').value);
    formData.append('phone', document.getElementById('phone').value);
    formData.append('status', document.getElementById('status').value);
    
    fetch('../api/admin_update_staff.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('保存成功');
            closeModal();
            loadStaffManagement();
        } else {
            alert('保存失败：' + data.message);
        }
    })
    .catch(error => {
        alert('保存失败：' + error);
    });
}

// 编辑角色
function editRoleModal(id) {
    currentEditType = 'role';
    currentEditId = id;
    currentAction = 'edit';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>角色名称：</label>
                <input type="text" id="role_name" placeholder="请输入角色名称" required>
            </div>
            <div class="form-group">
                <label>角色描述：</label>
                <textarea id="description" placeholder="请输入角色描述"></textarea>
            </div>
        </form>
    `;
    openModal('编辑角色', formHtml);
}

function saveRoleEdit() {
    const formData = new FormData();
    formData.append('id', currentEditId);
    formData.append('role_name', document.getElementById('role_name').value);
    formData.append('description', document.getElementById('description').value);
    
    fetch('../api/admin_update_role.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('保存成功');
            closeModal();
            loadPermissionsManagement();
        } else {
            alert('保存失败：' + data.message);
        }
    })
    .catch(error => {
        alert('保存失败：' + error);
    });
}


// 编辑公告
function editNoticeModal(id) {
    currentEditType = 'notice';
    currentEditId = id;
    currentAction = 'edit';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>公告标题：</label>
                <input type="text" id="title" placeholder="请输入公告标题" required>
            </div>
            <div class="form-group">
                <label>公告内容：</label>
                <textarea id="content" placeholder="请输入公告内容" style="min-height: 150px;"></textarea>
            </div>
            <div class="form-group">
                <label>状态：</label>
                <select id="status">
                    <option value="1">已发布</option>
                    <option value="0">草稿</option>
                </select>
            </div>
        </form>
    `;
    openModal('编辑公告', formHtml);
}

function saveNoticeEdit() {
    const formData = new FormData();
    formData.append('id', currentEditId);
    formData.append('title', document.getElementById('title').value);
    formData.append('content', document.getElementById('content').value);
    formData.append('status', document.getElementById('status').value);
    
    fetch('../api/admin_update_notice.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('保存成功');
            closeModal();
            loadSettingsManagement();
        } else {
            alert('保存失败：' + data.message);
        }
    })
    .catch(error => {
        alert('保存失败：' + error);
    });
}

// ==================== 添加模态框函数 ====================

// 添加政策
function addPolicyModal() {
    currentEditType = 'policy';
    currentEditId = 0;
    currentAction = 'add';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>政策标题：</label>
                <input type="text" id="title" placeholder="请输入政策标题" required>
            </div>
            <div class="form-group">
                <label>政策分类：</label>
                <select id="category">
                    <option value="agriculture">涉农政策</option>
                    <option value="tourism">文旅政策</option>
                    <option value="business">营商政策</option>
                    <option value="livelihood">民生政策</option>
                    <option value="other">其他政策</option>
                </select>
            </div>
            <div class="form-group">
                <label>发布部门：</label>
                <input type="text" id="department" placeholder="请输入发布部门">
            </div>
            <div class="form-group">
                <label>政策摘要：</label>
                <textarea id="summary" placeholder="请输入政策摘要"></textarea>
            </div>
            <div class="form-group">
                <label>政策内容：</label>
                <textarea id="content" placeholder="请输入政策详细内容" style="min-height: 120px;"></textarea>
            </div>
        </form>
    `;
    openModal('添加政策', formHtml);
}

function saveAddPolicy() {
    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value;
    const department = document.getElementById('department').value.trim();
    const summary = document.getElementById('summary').value.trim();
    const content = document.getElementById('content').value.trim();
    
    if (!title || !content) {
        alert('请填写政策标题和内容');
        return;
    }
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', category);
    formData.append('department', department);
    formData.append('summary', summary);
    formData.append('content', content);
    
    fetch('../api/admin_add_policy.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('添加成功');
            closeModal();
            loadPoliciesManagement();
        } else {
            alert('添加失败：' + data.message);
        }
    })
    .catch(error => {
        alert('添加失败：' + error);
    });
}

// 添加政务事项
function addServiceModal() {
    currentEditType = 'service';
    currentEditId = 0;
    currentAction = 'add';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>事项名称：</label>
                <input type="text" id="item_name" placeholder="请输入事项名称" required>
            </div>
            <div class="form-group">
                <label>事项类型：</label>
                <select id="item_type">
                    <option value="personal">个人办事</option>
                    <option value="enterprise">企业办事</option>
                    <option value="livelihood">民生服务</option>
                </select>
            </div>
            <div class="form-group">
                <label>办理部门：</label>
                <input type="text" id="department" placeholder="请输入办理部门">
            </div>
            <div class="form-group">
                <label>事项描述：</label>
                <textarea id="description" placeholder="请输入事项描述"></textarea>
            </div>
            <div class="form-group">
                <label>办理条件：</label>
                <textarea id="conditions" placeholder="请输入办理条件"></textarea>
            </div>
            <div class="form-group">
                <label>所需材料：</label>
                <textarea id="materials" placeholder="请输入所需材料，每行一项"></textarea>
            </div>
            <div class="form-group">
                <label>办理流程：</label>
                <textarea id="process" placeholder="请输入办理流程"></textarea>
            </div>
            <div class="form-group">
                <label>办理时限：</label>
                <input type="text" id="time_limit" placeholder="例如：5个工作日">
            </div>
        </form>
    `;
    openModal('添加政务事项', formHtml);
}

function saveAddService() {
    const item_name = document.getElementById('item_name').value.trim();
    const item_type = document.getElementById('item_type').value;
    const department = document.getElementById('department').value.trim();
    const description = document.getElementById('description').value.trim();
    const conditions = document.getElementById('conditions').value.trim();
    const materials = document.getElementById('materials').value.trim();
    const process = document.getElementById('process').value.trim();
    const time_limit = document.getElementById('time_limit').value.trim();
    
    if (!item_name || !item_type) {
        alert('请填写事项名称和类型');
        return;
    }
    
    const formData = new FormData();
    formData.append('action', 'add');
    formData.append('item_name', item_name);
    formData.append('item_type', item_type);
    formData.append('department', department);
    formData.append('description', description);
    formData.append('conditions', conditions);
    formData.append('materials', materials);
    formData.append('process', process);
    formData.append('time_limit', time_limit);
    
    fetch('../api/admin_manage_services.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('添加成功');
            closeModal();
            loadServicesManagement();
        } else {
            alert('添加失败：' + data.message);
        }
    })
    .catch(error => {
        alert('添加失败：' + error);
    });
}

// 添加工作人员
function addStaffModal() {
    currentEditType = 'staff';
    currentEditId = 0;
    currentAction = 'add';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>登录账号：</label>
                <input type="text" id="username" placeholder="请输入登录账号" required>
            </div>
            <div class="form-group">
                <label>登录密码：</label>
                <input type="password" id="password" placeholder="请输入登录密码" required>
            </div>
            <div class="form-group">
                <label>真实姓名：</label>
                <input type="text" id="real_name" placeholder="请输入真实姓名" required>
            </div>
            <div class="form-group">
                <label>部门：</label>
                <input type="text" id="department" placeholder="请输入所属部门">
            </div>
            <div class="form-group">
                <label>职位：</label>
                <input type="text" id="position" placeholder="请输入职位">
            </div>
            <div class="form-group">
                <label>联系电话：</label>
                <input type="text" id="phone" placeholder="请输入联系电话">
            </div>
            <div class="form-group">
                <label>邮箱：</label>
                <input type="email" id="email" placeholder="请输入邮箱地址">
            </div>
        </form>
    `;
    openModal('添加工作人员', formHtml);
}

function saveAddStaff() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const real_name = document.getElementById('real_name').value.trim();
    const department = document.getElementById('department').value.trim();
    const position = document.getElementById('position').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    
    if (!username || !password || !real_name) {
        alert('请填写账号、密码和姓名');
        return;
    }
    
    const formData = new FormData();
    formData.append('action', 'add');
    formData.append('username', username);
    formData.append('password', password);
    formData.append('real_name', real_name);
    formData.append('department', department);
    formData.append('position', position);
    formData.append('phone', phone);
    formData.append('email', email);
    
    fetch('../api/admin_manage_staff.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('添加成功');
            closeModal();
            loadStaffManagement();
        } else {
            alert('添加失败：' + data.message);
        }
    })
    .catch(error => {
        alert('添加失败：' + error);
    });
}

// 添加角色
function addRoleModal() {
    currentEditType = 'role';
    currentEditId = 0;
    currentAction = 'add';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>角色名称：</label>
                <input type="text" id="role_name" placeholder="请输入角色名称" required>
            </div>
            <div class="form-group">
                <label>角色描述：</label>
                <textarea id="description" placeholder="请输入角色描述"></textarea>
            </div>
            <div class="form-group">
                <label>权限设置：</label>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:5px;">
                    <label style="display:flex;align-items:center;gap:5px;font-weight:normal;">
                        <input type="checkbox" name="permissions" value="users"> 用户管理
                    </label>
                    <label style="display:flex;align-items:center;gap:5px;font-weight:normal;">
                        <input type="checkbox" name="permissions" value="services"> 事项管理
                    </label>
                    <label style="display:flex;align-items:center;gap:5px;font-weight:normal;">
                        <input type="checkbox" name="permissions" value="policies"> 政策管理
                    </label>
                    <label style="display:flex;align-items:center;gap:5px;font-weight:normal;">
                        <input type="checkbox" name="permissions" value="orders"> 工单管理
                    </label>
                    <label style="display:flex;align-items:center;gap:5px;font-weight:normal;">
                        <input type="checkbox" name="permissions" value="feedback"> 反馈管理
                    </label>
                    <label style="display:flex;align-items:center;gap:5px;font-weight:normal;">
                        <input type="checkbox" name="permissions" value="staff"> 人员管理
                    </label>
                    <label style="display:flex;align-items:center;gap:5px;font-weight:normal;">
                        <input type="checkbox" name="permissions" value="statistics"> 数据统计
                    </label>
                    <label style="display:flex;align-items:center;gap:5px;font-weight:normal;">
                        <input type="checkbox" name="permissions" value="settings"> 系统设置
                    </label>
                </div>
            </div>
        </form>
    `;
    openModal('添加角色', formHtml);
}

function saveAddRole() {
    const role_name = document.getElementById('role_name').value.trim();
    const description = document.getElementById('description').value.trim();
    const checkboxes = document.querySelectorAll('input[name="permissions"]:checked');
    const permissions = Array.from(checkboxes).map(cb => cb.value).join(',');
    
    if (!role_name) {
        alert('请填写角色名称');
        return;
    }
    
    const formData = new FormData();
    formData.append('action', 'add');
    formData.append('role_name', role_name);
    formData.append('description', description);
    formData.append('permissions', permissions);
    
    fetch('../api/admin_manage_roles.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('添加成功');
            closeModal();
            loadPermissionsManagement();
        } else {
            alert('添加失败：' + data.message);
        }
    })
    .catch(error => {
        alert('添加失败：' + error);
    });
}

// 添加公告
function addNoticeModal() {
    currentEditType = 'notice';
    currentEditId = 0;
    currentAction = 'add';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>公告标题：</label>
                <input type="text" id="title" placeholder="请输入公告标题" required>
            </div>
            <div class="form-group">
                <label>公告内容：</label>
                <textarea id="content" placeholder="请输入公告内容" style="min-height: 150px;"></textarea>
            </div>
            <div class="form-group">
                <label>状态：</label>
                <select id="status">
                    <option value="1">已发布</option>
                    <option value="0">草稿</option>
                </select>
            </div>
        </form>
    `;
    openModal('添加公告', formHtml);
}

function saveAddNotice() {
    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();
    const status = document.getElementById('status').value;
    
    if (!title || !content) {
        alert('请填写公告标题和内容');
        return;
    }
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('status', status);
    
    fetch('../api/admin_add_notice.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('添加成功');
            closeModal();
            loadSettingsManagement();
        } else {
            alert('添加失败：' + data.message);
        }
    })
    .catch(error => {
        alert('添加失败：' + error);
    });
}

// ==================== 查看/处理工单 ====================

// 查看工单详情
function viewOrderModal(id) {
    fetch(`../api/admin_get_order_detail.php?id=${id}`)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.data.order) {
                const order = data.data.order;
                const statusNames = {
                    'pending': '待处理',
                    'processing': '处理中',
                    'completed': '已完成',
                    'rejected': '已驳回',
                    'cancelled': '已取消'
                };

                let requiredMaterialsHtml = '';
                try {
                    var mats = JSON.parse(order.required_materials || '[]');
                    if (Array.isArray(mats) && mats.length > 0) {
                        requiredMaterialsHtml = '<p><strong>所需材料：</strong></p><ul style="margin:0 0 8px 20px;">' +
                            mats.map(function(m) { return '<li>' + m + '</li>'; }).join('') + '</ul>';
                    }
                } catch(e) {
                    if (order.required_materials) {
                        requiredMaterialsHtml = '<p><strong>所需材料：</strong>' + order.required_materials + '</p>';
                    }
                }

                let processHtml = '';
                try {
                    var steps = JSON.parse(order.service_process || '[]');
                    if (Array.isArray(steps) && steps.length > 0) {
                        processHtml = '<p><strong>办理流程：</strong></p><ol style="margin:0 0 8px 20px;">' +
                            steps.map(function(s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
                    }
                } catch(e) {}

                const detailHtml = `
                    <div style="line-height: 1.8; max-height: 70vh; overflow-y: auto;">
                        <h4 style="color:#1a73e8;border-bottom:2px solid #1a73e8;padding-bottom:8px;margin-bottom:12px;">基本信息</h4>
                        <p><strong>工单号：</strong>${order.order_number}</p>
                        <p><strong>事项名称：</strong>${order.item_name || '-'}</p>
                        <p><strong>状态：</strong><span style="color:${order.status === 'completed' ? '#4caf50' : order.status === 'rejected' ? '#f44336' : '#ff9800'}">${statusNames[order.status] || order.status}</span></p>
                        <p><strong>提交时间：</strong>${order.submit_time || '-'}</p>
                        <p><strong>预计完成：</strong>${order.estimated_time || '未设置'}</p>
                        <p><strong>办理部门：</strong>${order.service_department || '-'}</p>
                        <p><strong>办理时限：</strong>${order.service_time_limit || '-'}</p>
                        ${order.staff_name ? `<p><strong>处理人：</strong>${order.staff_name}${order.staff_phone ? ' (' + order.staff_phone + ')' : ''}</p>` : ''}
                        ${order.process_time ? `<p><strong>受理时间：</strong>${order.process_time}</p>` : ''}
                        ${order.complete_time ? `<p><strong>办结时间：</strong>${order.complete_time}</p>` : ''}

                        <h4 style="color:#1a73e8;border-bottom:2px solid #1a73e8;padding-bottom:8px;margin:16px 0 12px;">申请人信息</h4>
                        <p><strong>用户姓名：</strong>${order.user_name || '-'}</p>
                        <p><strong>联系电话：</strong>${order.user_phone || '-'}</p>
                        ${order.user_id_card ? `<p><strong>身份证号：</strong>${order.user_id_card}</p>` : ''}
                        ${order.user_village ? `<p><strong>所在村/地址：</strong>${order.user_village}</p>` : ''}

                        ${order.service_description || order.service_conditions || requiredMaterialsHtml || processHtml ? `
                            <h4 style="color:#1a73e8;border-bottom:2px solid #1a73e8;padding-bottom:8px;margin:16px 0 12px;">事项详情</h4>
                            ${order.service_description ? `<p><strong>事项说明：</strong>${order.service_description}</p>` : ''}
                            ${order.service_conditions ? `<p><strong>办理条件：</strong>${order.service_conditions}</p>` : ''}
                            ${requiredMaterialsHtml}
                            ${processHtml}
                        ` : ''}

                        <h4 style="color:#1a73e8;border-bottom:2px solid #1a73e8;padding-bottom:8px;margin:16px 0 12px;">提交内容</h4>
                        <p><strong>已提交材料：</strong>${order.materials || '暂无'}</p>
                        ${order.remark ? `<p><strong>申请信息：</strong>${order.remark}</p>` : '<p><strong>申请信息：</strong>暂无</p>'}
                    </div>
                `;

                openModal('工单详情 - ' + (order.item_name || ''), detailHtml);
            } else {
                alert('获取工单详情失败');
            }
        })
        .catch(error => {
            alert('获取工单详情失败：' + error);
        });
}

// 处理工单
function processOrderModal(id) {
    currentEditType = 'order';
    currentEditId = id;
    currentAction = 'edit';
    
    const formHtml = `
        <form id="editForm">
            <div class="form-group">
                <label>处理操作：</label>
                <select id="action" onchange="toggleRemarkField()">
                    <option value="">请选择操作</option>
                    <option value="accept">接受处理</option>
                    <option value="complete">完成</option>
                    <option value="reject">驳回</option>
                </select>
            </div>
            <div class="form-group" id="remarkGroup" style="display: none;">
                <label>备注说明：</label>
                <textarea id="remark" placeholder="请输入备注说明"></textarea>
            </div>
        </form>
    `;
    openModal('处理工单', formHtml);
}

function toggleRemarkField() {
    const action = document.getElementById('action').value;
    const remarkGroup = document.getElementById('remarkGroup');
    if (action === 'reject' || action === 'complete') {
        remarkGroup.style.display = 'block';
    } else {
        remarkGroup.style.display = 'none';
    }
}

function saveOrderProcess() {
    const action = document.getElementById('action').value;
    const remark = document.getElementById('remark') ? document.getElementById('remark').value : '';
    
    if (!action) {
        alert('请选择处理操作');
        return;
    }
    
    const formData = new FormData();
    formData.append('id', currentEditId);
    formData.append('action', action);
    formData.append('remark', remark);
    
    fetch('../api/admin_process_order.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('处理成功');
            closeModal();
            loadOrdersManagement();
        } else {
            alert('处理失败：' + data.message);
        }
    })
    .catch(error => {
        alert('处理失败：' + error);
    });
}
