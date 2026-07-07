// src/components/AdminCalendar.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient'; 

function AdminCalendar() {
  const navigate = useNavigate();
  
  const [currentMonthDate, setCurrentMonthDate] = useState(new Date(2026, 5)); 
  const [selectedDateStr, setSelectedDateStr] = useState('2026-06-12'); 
  
  const [selectedEventType, setSelectedEventType] = useState('グランドゴルフ');
  const [freeText, setFreeText] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [driverCount, setDriverCount] = useState(1);
  const [assistantCount, setAssistantCount] = useState(1);
  
  const [dayEvents, setDayEvents] = useState([]); 
  const [monthEvents, setMonthEvents] = useState([]); 
  const [holidays, setHolidays] = useState({});

  const eventTypes = [
    { id: 'golf', name: 'グランドゴルフ', icon: '🏌️‍♂️' },
    { id: 'gym', name: 'シニア体操', icon: '🙌' },
    { id: 'eat', name: '食べようの会', icon: '🍲' },
    { id: 'mama', name: 'ママ友の会', icon: '👩‍👦' },
    { id: 'cafe', name: 'ベイタウンカフェ', icon: '☕' },
    { id: 'chorus', name: 'コーラス', icon: '🎵' },
  ];

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth(); 

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const calendarDays = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    calendarDays.push(day);
  }

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const res = await fetch(`https://holidays-jp.github.io/api/v1/${year}/date.json`);
        if (res.ok) {
          const data = await res.json();
          setHolidays(data || {});
        }
      } catch (error) {
        console.error('祝日データの取得に失敗したよ:', error);
      }
    };
    fetchHolidays();
  }, [year]);

  const fetchMonthEvents = async () => {
    try {
      const startOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-01`;
      const endOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-${String(totalDays).padStart(2, '0')}`;

      const { data, error } = await supabase
        .from('events')
        .select('*')
        .gte('event_date', startOfMonth)
        .lte('event_date', endOfMonth);

      if (error) throw error;
      setMonthEvents(data || []);
    } catch (error) {
      console.error('月間データの取得失敗:', error.message);
    }
  };

  useEffect(() => {
    fetchMonthEvents();
  }, [currentMonthDate]);

  useEffect(() => {
    const filtered = monthEvents.filter(ev => ev.event_date === selectedDateStr);
    filtered.sort((a, b) => a.start_time.localeCompare(b.start_time));
    setDayEvents(filtered);
  }, [selectedDateStr, monthEvents]);

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const handleDateClick = (day) => {
    const newDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDateStr(newDateStr);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('events')
        .insert([
          {
            event_date: selectedDateStr,
            event_type: selectedEventType,
            free_text: freeText,
            start_time: startTime,
            end_time: endTime,
            driver_count: driverCount,
            assistant_count: assistantCount,
          }
        ]);

      if (error) throw error;

      alert('募集を登録したよ！');
      setFreeText(''); 
      fetchMonthEvents(); 
    } catch (error) {
      alert('登録に失敗しちゃった…: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('この募集を削除しても大丈夫？')) return;

    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id);

      if (error) throw error;

      alert('募集を削除したよ。');
      fetchMonthEvents(); 
    } catch (error) {
      alert('削除に失敗しちゃった…: ' + error.message);
    }
  };

  return (
    <div className="admin-calendar-container">
      <style>{`
        .admin-calendar-container { max-width: 800px; margin: 20px auto; padding: 0 20px; font-family: sans-serif; color: #333; box-sizing: border-box; }
        .calendar-box { border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; background-color: #fff; margin-bottom: 20px; max-width: 600px; margin-left: auto; margin-right: auto; box-sizing: border-box; }
        
        .calendar-grid { 
          display: grid; 
          grid-template-columns: repeat(7, 1fr); 
          border-top: 1px solid #e0e0e0;
          border-left: 1px solid #e0e0e0;
          background-color: #e0e0e0; 
          gap: 1px; 
          overflow: hidden;
          border-radius: 4px;
        }

        .calendar-day-tile {
          height: 68px; /* 💡 アイコンがでかくなるので、少しだけ高さを足して余裕を持たせたよ */
          display: flex; 
          flex-direction: column;
          align-items: center; 
          justify-content: space-between; 
          padding: 5px 2px;
          cursor: pointer;
          background-color: #fff;
          box-sizing: border-box;
        }

        .form-box { border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; background-color: #fff; margin-bottom: 20px; box-sizing: border-box; }
        .event-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; margin-bottom: 20px; }
        .flex-inputs { display: flex; gap: 15px; margin-bottom: 15px; }
        .flex-child { flex: 1; }
        .event-item { display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee; }
        
        /* 💡 カレンダー内のアイコンラッパーの調整 */
        .calendar-icon-wrapper {
          display: flex;
          gap: 4px; /* 💡 アイコン同士の間隔を少し広げたよ */
          justify-content: center;
          align-items: center;
          width: 100%;
          overflow: hidden;
          min-height: 24px; /* 領域をキープしてガタつき防止 */
        }
        
        /* 💡 ここでアイコンサイズをでっかくしたよ！ */
        .calendar-mini-icon {
          font-size: 22px; 
          line-height: 1;
        }

        @media (max-width: 600px) {
          .admin-calendar-container { margin: 10px auto; padding: 0 10px; }
          .event-grid { grid-template-columns: repeat(3, 1fr); gap: 8px; }
          .flex-inputs { flex-direction: column; gap: 12px; margin-bottom: 12px; }
          button[type="submit"] { width: 100%; padding: 14px 24px !important; font-size: 16px !important; }
          .calendar-day-tile { height: 58px !important; }
          .calendar-mini-icon { font-size: 18px; } /* スマホでは程よいサイズに調整 */
        }
      `}</style>
      
      {/* ヘッダー */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h2 style={{ fontSize: '20px', margin: 0 }}>📅 管理者画面</h2>
        <div style={{ fontSize: '14px' }}>
          <span onClick={() => navigate('/customer-calendar')} style={{ marginRight: '15px', cursor: 'pointer', textDecoration: 'underline', color: '#555' }}>一般用</span>
          <span onClick={() => navigate('/admin-login')} style={{ cursor: 'pointer', textDecoration: 'underline', color: '#555' }}>ログアウト</span>
        </div>
      </div>

      {/* カレンダー */}
      <div className="calendar-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', fontWeight: 'bold', fontSize: '16px' }}>
          <span onClick={handlePrevMonth} style={{ cursor: 'pointer', padding: '5px 15px', userSelect: 'none' }}>＜</span>
          <span>{year}年 {month + 1}月</span>
          <span onClick={handleNextMonth} style={{ cursor: 'pointer', padding: '5px 15px', userSelect: 'none' }}>＞</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontWeight: 'bold', fontSize: '13px', marginBottom: '10px' }}>
          <div style={{ color: '#c53030' }}>日</div>
          <div>月</div><div>火</div><div>水</div><div>木</div><div>金</div>
          <div style={{ color: '#2b6cb0' }}>土</div>
        </div>

        <div className="calendar-grid">
          {calendarDays.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} style={{ backgroundColor: '#f8f9fa' }} />;

            const thisDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isSelected = selectedDateStr === thisDateStr;
            const isToday = thisDateStr === '2026-06-12';
            const isHoliday = holidays.hasOwnProperty(thisDateStr);
            const holidayName = holidays[thisDateStr];

            const matchedEvents = monthEvents.filter(ev => ev.event_date === thisDateStr);

            return (
              <div
                key={`day-${thisDateStr}`}
                onClick={() => handleDateClick(day)} 
                className="calendar-day-tile"
                style={{
                  backgroundColor: isSelected ? '#4c6ef5' : (isToday ? '#edf2ff' : '#fff'),
                  color: isSelected ? 'white' : (isHoliday || idx % 7 === 0 ? '#c53030' : (idx % 7 === 6 ? '#2b6cb0' : '#333')),
                  boxShadow: isToday && !isSelected ? 'inset 0 0 0 2px #4c6ef5' : 'none',
                }}
              >
                <span style={{ fontWeight: isSelected || isToday || isHoliday ? 'bold' : 'normal', fontSize: '13px' }}>{day}</span>
                
                <div className="calendar-icon-wrapper">
                  {matchedEvents.length > 0 ? (
                    matchedEvents.map(ev => {
                      const iconObj = eventTypes.find(t => t.name === ev.event_type);
                      return (
                        <span key={ev.id} className="calendar-mini-icon" title={ev.event_type}>
                          {iconObj?.icon || '📅'}
                        </span>
                      );
                    })
                  ) : (
                    isHoliday && !isSelected && (
                      <span style={{ fontSize: '9px', color: '#c53030', transform: 'scale(0.8)', whiteSpace: 'nowrap', display: 'block', maxWidth: '100%', overflow: 'hidden' }}>
                        {holidayName}
                      </span>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 選択した日のイベント一覧表示エリア */}
      <div className="form-box" style={{ marginBottom: '20px', borderLeft: '4px solid #4c6ef5' }}>
        <h3 style={{ fontSize: '16px', marginTop: 0, marginBottom: '10px' }}>現在の登録内容 ({selectedDateStr})</h3>
        {dayEvents.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#888', margin: 0 }}>この日の募集はまだありません。</p>
        ) : (
          dayEvents.map(ev => {
            const iconObj = eventTypes.find(t => t.name === ev.event_type);
            return (
              <div key={ev.id} className="event-item">
                <div style={{ fontSize: '14px' }}>
                  <strong>{iconObj?.icon} {ev.event_type}</strong> ({ev.start_time}～{ev.end_time})
                  {ev.free_text && <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>メモ: {ev.free_text}</div>}
                  <div style={{ fontSize: '11px', color: '#888' }}>枠: 運転手{ev.driver_count}人 / 添乗員{ev.assistant_count}人</div>
                </div>
                <button 
                  onClick={() => handleDelete(ev.id)}
                  style={{ backgroundColor: '#fff', border: '1px solid #e0e0e0', color: '#c53030', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                >
                  🗑️ 削除
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* 募集作成フォーム */}
      <div className="form-box">
        <h3 style={{ fontSize: '16px', marginTop: 0, marginBottom: '5px' }}>新規募集を作成</h3>
        <p style={{ fontSize: '13px', color: '#666', marginTop: 0, marginBottom: '15px' }}>イベント種類（画像から選択・任意）</p>

        <div className="event-grid">
          {eventTypes.map(type => {
            const isSelected = selectedEventType === type.name;
            return (
              <div key={type.id} onClick={() => setSelectedEventType(type.name)} style={{ border: isSelected ? '2px solid #4c6ef5' : '1px solid #e0e0e0', borderRadius: '6px', padding: '10px 5px', textAlign: 'center', cursor: 'pointer', backgroundColor: isSelected ? '#f8f9fa' : '#fff' }}>
                <div style={{ fontSize: '24px', marginBottom: '5px' }}>{type.icon}</div>
                <div style={{ fontSize: '11px', color: '#333' }}>{type.name}</div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleRegister}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px' }}>自由記入（イベント名・メモ等・任意）</label>
            <input type="text" placeholder="例：地域清掃ボランティアなど" value={freeText} onChange={(e) => setFreeText(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
          </div>

          <div className="flex-inputs">
            <div className="flex-child">
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px' }}>開始</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
            </div>
            <div className="flex-child">
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px' }}>終了</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
            </div>
          </div>

          <div className="flex-inputs" style={{ marginBottom: '20px' }}>
            <div className="flex-child">
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px' }}>運転手の枠</label>
              <input type="number" min="0" value={driverCount} onChange={(e) => setDriverCount(Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
            </div>
            <div className="flex-child">
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px' }}>添乗員の枠</label>
              <input type="number" min="0" value={assistantCount} onChange={(e) => setAssistantCount(Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
            </div>
          </div>

          <button type="submit" style={{ backgroundColor: '#4c6ef5', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '6px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>
            登録する
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminCalendar;