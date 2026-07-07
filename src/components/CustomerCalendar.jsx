// src/components/CustomerCalendar.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient'; 

function CustomerCalendar() {
  const navigate = useNavigate();
  
  const [currentMonthDate, setCurrentMonthDate] = useState(new Date(2026, 5)); 
  const [selectedDateStr, setSelectedDateStr] = useState('2026-06-12'); 
  
  const [dayEvents, setDayEvents] = useState([]); 
  const [monthEvents, setMonthEvents] = useState([]); 
  const [holidays, setHolidays] = useState({}); 

  const eventTypes = [
    { name: 'グランドゴルフ', icon: '🏌️‍♂️' },
    { name: 'シニア体操', icon: '🙌' },
    { name: '食べようの会', icon: '🍲' },
    { name: 'ママ友の会', icon: '👩‍👦' },
    { name: 'ベイタウンカフェ', icon: '☕' },
    { name: 'コーラス', icon: '🎵' },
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

  const handleReserve = async (eventId, roleType) => {
    const roleName = roleType === 'driver' ? '運転手' : '添乗員';
    
    if (!window.confirm(`${roleName}として参加予約を確定しますか？`)) return;

    try {
      // 1. reservations テーブルに予約データをインサート
      const { error: reserveError } = await supabase
        .from('reservations')
        .insert([
          {
            event_id: eventId,
            role_type: roleType
            // ※ログイン連携するまでは user_id は空欄（NULL）で自動的に通るよ
          }
        ]);

      if (reserveError) throw reserveError;

      // 2. events テーブルの該当する募集残枠を1つ減らす
      const targetEvent = dayEvents.find(ev => ev.id === eventId);
      if (!targetEvent) return;

      const updateData = {};
      if (roleType === 'driver') {
        updateData.driver_count = Math.max(0, targetEvent.driver_count - 1);
      } else {
        updateData.assistant_count = Math.max(0, targetEvent.assistant_count - 1);
      }

      const { error: updateError } = await supabase
        .from('events')
        .update(updateData)
        .eq('id', eventId);

      if (updateError) throw updateError;

      alert(`${roleName}としての参加予約が完了したよ！`);
      
      // 3. カレンダーの表示を最新状態に更新
      fetchMonthEvents();

    } catch (error) {
      alert('予約に失敗しちゃった…: ' + error.message);
    }
  };

  return (
    <div className="user-calendar-container">
      <style>{`
        .user-calendar-container { max-width: 800px; margin: 20px auto; padding: 0 20px; font-family: sans-serif; color: #333; box-sizing: border-box; }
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
          height: 68px; 
          display: flex; 
          flex-direction: column;
          align-items: center; 
          justify-content: space-between; 
          padding: 5px 2px;
          cursor: pointer;
          background-color: #fff;
          box-sizing: border-box;
        }

        .event-list-box { border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; background-color: #fff; margin-bottom: 20px; box-sizing: border-box; }
        .user-event-card { border: 1px solid #eee; border-radius: 8px; padding: 15px; margin-bottom: 15px; background-color: #fcfcfc; border-left: 4px solid #4c6ef5; }
        
        .reserve-btn { background-color: #4c6ef5; color: white; border: none; padding: 10px 18px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 13px; transition: background-color 0.2s; }
        .reserve-btn:hover { background-color: #3b5bdb; }
        
        .calendar-icon-wrapper { display: flex; gap: 4px; justify-content: center; align-items: center; width: 100%; overflow: hidden; min-height: 24px; }
        .calendar-mini-icon { font-size: 22px; line-height: 1; }

        @media (max-width: 600px) {
          .user-calendar-container { margin: 10px auto; padding: 0 10px; }
          .calendar-day-tile { height: 58px !important; }
          .calendar-mini-icon { font-size: 18px; }
          .event-meta-flex { flex-direction: column; align-items: flex-start !important; gap: 10px; }
          .btn-group { width: 100%; justify-content: space-between; }
        }
      `}</style>
      
      {/* ヘッダー */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h2 style={{ fontSize: '20px', margin: 0 }}>📅 ボランティア予約画面</h2>
        <div style={{ fontSize: '14px', display: 'flex', gap: '15px', alignItems: 'center' }}>
          {/* 管理者画面へのリンクを左側に配置 */}
          <span 
            onClick={() => navigate('/admin-login')} 
            style={{ cursor: 'pointer', textDecoration: 'underline', color: '#555' }}
          >
            管理者画面へ
          </span>
          <span style={{ color: '#ccc' }}>|</span>
          {/* ログアウトボタンを一番右側に配置 */}
          <span 
            onClick={async () => {
              const { error } = await supabase.auth.signOut();
              if (error) {
                alert('ログアウトに失敗したよ: ' + error.message);
              } else {
                alert('ログアウトしたよ！');
                navigate('/'); // ログイン画面に戻る
              }
            }} 
            style={{ cursor: 'pointer', textDecoration: 'underline', color: '#e74c3c', fontWeight: 'bold' }}
          >
            ログアウト
          </span>
        </div>
      </div>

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

      <div className="event-list-box">
        <h3 style={{ fontSize: '16px', marginTop: 0, marginBottom: '15px', borderBottom: '2px solid #eee', paddingBottom: '8px' }}>
          {selectedDateStr} の募集中のイベント
        </h3>

        {dayEvents.length === 0 ? (
          <p style={{ fontSize: '14px', color: '#888', margin: 0, textAlign: 'center', padding: '20px 0' }}>
            選択された日の募集はありません。
          </p>
        ) : (
          dayEvents.map(ev => {
            const iconObj = eventTypes.find(t => t.name === ev.event_type);
            return (
              <div key={ev.id} className="user-event-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', fontSize: '17px' }}>{iconObj?.icon || '📅'} {ev.event_type}</h4>
                    <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#4c6ef5', marginBottom: '8px' }}>
                      ⏰ {ev.start_time} ～ {ev.end_time}
                    </div>
                    {ev.free_text && <p style={{ margin: '5px 0', fontSize: '13px', color: '#555', backgroundColor: '#f1f3f5', padding: '8px', borderRadius: '4px' }}>{ev.free_text}</p>}
                  </div>
                </div>

                <div className="event-meta-flex" style={{ marginTop: '15px', paddingTop: '12px', borderTop: '1px dashed #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', color: '#666' }}>
                    現在の募集残枠：運転手 <span style={{ fontWeight: 'bold', color: '#333', fontSize: '14px' }}>{ev.driver_count}名</span> / 添乗員 <span style={{ fontWeight: 'bold', color: '#333', fontSize: '14px' }}>{ev.assistant_count}名</span>
                  </div>
                  <div className="btn-group" style={{ display: 'flex', gap: '8px' }}>
                    {ev.driver_count > 0 && (
                      <button className="reserve-btn" onClick={() => handleReserve(ev.id, 'driver')}>運転手として参加</button>
                    )}
                    {ev.assistant_count > 0 && (
                      <button className="reserve-btn" style={{ backgroundColor: '#10b981' }} onClick={() => handleReserve(ev.id, 'assistant')}>添乗員として参加</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}

export default CustomerCalendar;