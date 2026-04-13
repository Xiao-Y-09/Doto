/* --- 逻辑和结构文件 --- */
/* --- 控制页面有什么 怎么工作  管理功能 --- */
/* --- jsx 是 JavaScropt + XML 的缩写 ，，JSX 就是让你可以在 JavaScript 里直接写 HTML 标签的一种语法。--- */

/* --- 整个文件的结构就是三个组件：App 是外壳（管 tab 切换和计划表）--- */
/* --- DiaryView 管日记，RecordsView 管今日记录。--- */
/* --- 它们各自独立管理自己的数据，但都用 localStorage 来存东西。--- */

import React, { useState, useEffect } from 'react';
import './App.css';

// 辅助函数：格式化日期为 YYYY-MM-DD
const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

// 主组件 整个页面的外壳 。管三件事：tab 切换（日记/今日记录）、悬浮计划表的展开折叠、计划表的增删改查。
function App() {
  const [activeTab, setActiveTab] = useState('diary');
  const [isFloatingOpen, setIsFloatingOpen] = useState(true);
  
  // --- 计划表状态 (Todo List) ---
  const [inputValue, setInputValue] = useState('');
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('my-tasks');
    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  useEffect(() => {
    localStorage.setItem('my-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (inputValue.trim()) {
      setTasks([...tasks, { id: Date.now(), text: inputValue, completed: false }]);
      setInputValue('');
    }
  };
  const toggleComplete = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };
  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="app-container">
      <main className="main-area">
        <div className="tab-nav">
          <button 
            className={`tab-btn ${activeTab === 'diary' ? 'active' : ''}`} 
            onClick={() => setActiveTab('diary')}
          >
            日记
          </button>
          <button 
            className={`tab-btn ${activeTab === 'records' ? 'active' : ''}`} 
            onClick={() => setActiveTab('records')}
          >
            今日记录
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'diary' ? <DiaryView /> : <RecordsView />}
        </div>
      </main>

      {/* 悬浮计划表 */}
      <div className={`floating-window ${!isFloatingOpen ? 'collapsed' : ''}`}>
        <div className="floating-header" onClick={() => setIsFloatingOpen(!isFloatingOpen)}>
          <span>计划表</span>
          <span className="toggle-icon">{isFloatingOpen ? '▴' : '▾'}</span>
        </div>
        {isFloatingOpen && (
          <div className="floating-body">
            <div className="plan-input-group">
              <input 
                type="text" value={inputValue} 
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTask()}
                placeholder="输入计划..."
              />
              <button onClick={addTask}>添加</button>
            </div>
            <div className="task-list">
              {tasks.length === 0 ? (
                <p className="empty-tip">暂无计划</p>
              ) : (
                tasks.map(task => (
                  <div key={task.id} className="task-item">
                    <div className="task-main">
                      <input type="checkbox" checked={task.completed} onChange={() => toggleComplete(task.id)} />
                      <span className={`task-text ${task.completed ? 'completed' : ''}`}>{task.text}</span>
                    </div>
                    <button className="delete-btn" onClick={() => deleteTask(task.id)}>✕</button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 日记页面组件。管日期选择、日记内容编辑、保存、显示最近日记列表。
const DiaryView = () => {
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [content, setContent] = useState('');
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(`diary_${selectedDate}`);
    setContent(saved || '');
  }, [selectedDate]);

  const saveDiary = () => {
    localStorage.setItem(`diary_${selectedDate}`, content);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const getRecentDiaries = () => {
    const recent = [];
    for (let i = 0; i < 30; i++) { 
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = formatDate(d);
      if (localStorage.getItem(`diary_${dateStr}`)) {
        recent.push(dateStr);
      }
      if (recent.length === 7) break;
    }
    return recent;
  };

  return (
    <div className="view-content">
      {showSaved && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '20px',
          zIndex: 1000,
          fontSize: '14px',
          transition: 'opacity 0.3s'
        }}>
          已保存
        </div>
      )}

      <div className="diary-header">
        <h2>我的日记</h2>
        <input 
          type="date" 
          value={selectedDate} 
          onChange={(e) => setSelectedDate(e.target.value)} 
        />
      </div>

      <textarea 
        className="diary-editor" 
        value={content} 
        onChange={(e) => setContent(e.target.value)} 
        placeholder="今天发生了什么？在这里记录你的心情..."
      ></textarea>

      <button className="save-btn" onClick={saveDiary}>保存日记</button>

      <div className="recent-section">
        <h3>最近日记</h3>
        <div className="recent-list">
          {getRecentDiaries().length === 0 ? (
            <p className="empty-tip">还没有记录</p>
          ) : (
            getRecentDiaries().map(date => (
              <button 
                key={date} 
                className={`recent-item ${selectedDate === date ? 'active' : ''}`}
                onClick={() => setSelectedDate(date)}
              >
                {date}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// 今日记录页面组件。管日期切换、事件输入、时间选择、记录列表显示
const RecordsView = () => {
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [records, setRecords] = useState([]);
  const [text, setText] = useState('');
  
  // 默认显示当前小时
  const [hour, setHour] = useState(new Date().getHours().toString().padStart(2, '0'));
  const [min, setMin] = useState('00');

  useEffect(() => {
    const saved = localStorage.getItem(`records_${selectedDate}`);
    setRecords(saved ? JSON.parse(saved) : []);
  }, [selectedDate]);

  const saveRecords = (newRecords) => {
    setRecords(newRecords);
    localStorage.setItem(`records_${selectedDate}`, JSON.stringify(newRecords));
  };

  const addRecord = () => {
    if (!text.trim()) return;
    const newRecord = {
      id: Date.now(),
      text,
      time: `${hour}:${min}`,
      timeValue: parseInt(hour) * 60 + parseInt(min)
    };
    const updated = [...records, newRecord].sort((a, b) => a.timeValue - b.timeValue);
    saveRecords(updated);
    setText('');
  };

  const deleteRecord = (id) => {
    const updated = records.filter(r => r.id !== id);
    saveRecords(updated);
  };

  return (
    <div className="view-content">
      <div className="records-header">
        <h2>今日记录</h2>
        <div className="date-switcher">
          <button onClick={() => {
            const d = new Date(selectedDate);
            d.setDate(d.getDate() - 1);
            setSelectedDate(formatDate(d));
          }}>◀</button>
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
          <button onClick={() => {
            const d = new Date(selectedDate);
            d.setDate(d.getDate() + 1);
            setSelectedDate(formatDate(d));
          }}>▶</button>
        </div>
      </div>

      <div className="record-input-bar">
        <input 
          type="text" placeholder="做了什么事..." 
          value={text} onChange={(e) => setText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addRecord()}
        />
        <div className="time-picker">
          <select value={hour} onChange={(e) => setHour(e.target.value)}>
            {[...Array(24).keys()].map(h => <option key={h} value={h.toString().padStart(2, '0')}>{h}时</option>)}
          </select>
          <span>:</span>
          <select value={min} onChange={(e) => setMin(e.target.value)}>
            {['00','15','30','45'].map(m => <option key={m} value={m}>{m}分</option>)}
          </select>
        </div>
        <button onClick={addRecord}>添加</button>
      </div>

      <div className="records-list">
        {records.length === 0 ? (
          <p className="empty-tip">该日期没有记录</p>
        ) : (
          records.map(r => (
            <div key={r.id} className="record-item">
              <span className="record-time">{r.time}</span>
              <span className="record-text">{r.text}</span>
              <button className="delete-btn" onClick={() => deleteRecord(r.id)}>✕</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default App;