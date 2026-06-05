const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const Database = require('./database');

let mainWindow;
let db;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;
  
  mainWindow.loadURL(startUrl);
  mainWindow.on('closed', () => (mainWindow = null));
}

app.on('ready', () => {
  db = new Database();
  createWindow();
  createMenu();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) createWindow();
});

// IPC Handlers
ipcMain.handle('get-transactions', async (event, filters) => {
  return db.getTransactions(filters);
});

ipcMain.handle('add-transaction', async (event, data) => {
  return db.addTransaction(data);
});

ipcMain.handle('update-transaction', async (event, id, data) => {
  return db.updateTransaction(id, data);
});

ipcMain.handle('delete-transaction', async (event, id) => {
  return db.deleteTransaction(id);
});

ipcMain.handle('get-categories', async () => {
  return db.getCategories();
});

ipcMain.handle('add-category', async (event, name, type, icon) => {
  return db.addCategory(name, type, icon);
});

ipcMain.handle('get-accounts', async () => {
  return db.getAccounts();
});

ipcMain.handle('add-account', async (event, name, type, balance) => {
  return db.addAccount(name, type, balance);
});

ipcMain.handle('get-budgets', async () => {
  return db.getBudgets();
});

ipcMain.handle('add-budget', async (event, data) => {
  return db.addBudget(data);
});

ipcMain.handle('get-statistics', async (event, startDate, endDate) => {
  return db.getStatistics(startDate, endDate);
});

ipcMain.handle('export-data', async (event, format) => {
  return db.exportData(format);
});

function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        { label: '退出', accelerator: 'CmdOrCtrl+Q', click: () => app.quit() }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { label: '撤销', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: '重做', accelerator: 'CmdOrCtrl+Y', role: 'redo' }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}
