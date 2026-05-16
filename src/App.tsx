import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  CodeBlock,
  Collapse,
  Cursor,
  Divider,
  Footer,
  Icon,
  Input,
  Modal,
  Select,
  Switch,
  Tabs,
  Time,
} from 'animal-island-ui';
import './App.css';

type Area = '北岸' | '果园' | '广场' | '码头';
type TabKey = 'tasks' | 'bulletin' | 'settings';

type Task = {
  id: number;
  title: string;
  detail: string;
  area: Area;
  done: boolean;
};

const initialTasks: Task[] = [
  { id: 1, title: '整理漂流瓶', detail: '记录今日配方，放入公告箱。', area: '北岸', done: true },
  { id: 2, title: '果园洒水', detail: '苹果树与桃树各检查一轮。', area: '果园', done: false },
  { id: 3, title: '广场广播', detail: '确认来访商人与活动安排。', area: '广场', done: false },
  { id: 4, title: '码头接待', detail: '给预约访客准备贝壳通行牌。', area: '码头', done: true },
  { id: 5, title: '木牌维护', detail: '替换被海风吹歪的指示牌。', area: '北岸', done: false },
];

const areaOptions = [
  { key: '北岸', label: '北岸' },
  { key: '果园', label: '果园' },
  { key: '广场', label: '广场' },
  { key: '码头', label: '码头' },
];

const visitorRows = [
  ['09:30', '狸克', '广场账本核对'],
  ['11:00', '傅达', '博物馆标本更新'],
  ['14:20', '然然', '码头花苗配送'],
];

const codeNote = `const islandMood = {
  weather: '晴',
  visitors: 3,
  motto: '先浇花，再开会'
}`;

export default function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [query, setQuery] = useState('');
  const [area, setArea] = useState<Area>('广场');
  const [guestMode, setGuestMode] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('tasks');
  const [isBroadcastOpen, setBroadcastOpen] = useState(false);

  const completedCount = tasks.filter((task) => task.done).length;
  const filteredTasks = useMemo(() => {
    const trimmedQuery = query.trim();

    return tasks.filter((task) => {
      const matchesArea = task.area === area;
      const matchesQuery =
        trimmedQuery.length === 0 ||
        task.title.includes(trimmedQuery) ||
        task.detail.includes(trimmedQuery);

      return matchesArea && matchesQuery;
    });
  }, [area, query, tasks]);

  const toggleTask = (id: number) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    );
  };

  const taskItems = (
    <div className="task-list">
      {filteredTasks.map((task) => (
        <div className="task-row" key={task.id}>
          <Checkbox
            value={task.done ? [task.id] : []}
            options={[
              {
                label: (
                  <span className="task-copy">
                    <strong>{task.title}</strong>
                    <small>{task.detail}</small>
                  </span>
                ),
                value: task.id,
              },
            ]}
            onChange={() => toggleTask(task.id)}
          />
        </div>
      ))}
      {filteredTasks.length === 0 && <p className="empty-state">这个区域暂时没有匹配的岛务。</p>}
    </div>
  );

  const bulletinItems = (
    <div className="bulletin-grid">
      {visitorRows.map(([time, name, note]) => (
        <article key={`${time}-${name}`} className="visitor-row">
          <strong>{time}</strong>
          <span>{name}</span>
          <small>{note}</small>
        </article>
      ))}
    </div>
  );

  const settingsItems = (
    <div className="settings-panel">
      <Collapse
        question="今日提示"
        answer="优先完成重点区域任务，再处理跨区域访客。广播只保留一条最重要的提醒。"
        defaultExpanded
      />
      <Collapse question="岛务规则" answer="已完成任务会保留在列表中，方便晚间复盘。切换区域不会清空搜索条件。" />
    </div>
  );

  return (
    <Cursor>
      <main className="island-shell">
        <section className="hero-panel" aria-label="无人岛今日概览">
          <div className="hero-copy">
            <p className="eyebrow">Animal Island Console</p>
            <h1>无人岛今日事务台</h1>
            <p className="hero-text">
              处理任务、访客与广播的小小值班桌。今天完成 {completedCount}/{tasks.length} 项岛务，
              当前重点区域是 {area}。
            </p>
          </div>
          <div className="hero-actions" aria-label="今日操作">
            <Time />
            <Button onClick={() => setBroadcastOpen(true)}>发布今日广播</Button>
          </div>
        </section>

        <Divider />

        <section className="dashboard-grid">
          <Card className="control-card">
            <div className="card-heading">
              <Icon name="icon-map" bounce />
              <div>
                <h2>值班筛选</h2>
                <p>{guestMode ? '访客通道开放中' : '仅处理岛民事务'}</p>
              </div>
            </div>

            <div className="field-stack">
              <label>
                <span>搜索岛务</span>
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="输入任务或备注"
                />
              </label>

              <label>
                <span>重点区域</span>
                <Select options={areaOptions} value={area} onChange={(nextArea) => setArea(nextArea as Area)} />
              </label>

              <label className="switch-row">
                <span>访客模式</span>
                <Switch
                  checked={guestMode}
                  checkedChildren="开"
                  unCheckedChildren="关"
                  onChange={(checked) => setGuestMode(checked)}
                />
              </label>
            </div>
          </Card>

          <Card className="workspace-card">
            <Tabs
              activeKey={activeTab}
              onChange={(nextKey) => setActiveTab(nextKey as TabKey)}
              items={[
                { key: 'tasks', label: '任务', children: taskItems },
                { key: 'bulletin', label: '公告', children: bulletinItems },
                { key: 'settings', label: '设置', children: settingsItems },
              ]}
              leafAnimation
            />
          </Card>

          <Card className="note-card">
            <div className="card-heading">
              <Icon name="icon-chat" bounce />
              <div>
                <h2>岛民便签</h2>
                <p>给今晚的自己留一段代码味备忘。</p>
              </div>
            </div>
            <CodeBlock code={codeNote} />
          </Card>
        </section>

        <p className="footer-note">无人岛今日事务台 · 使用 animal-island-ui 构建</p>
        <Footer type="sea" />

        <Modal open={isBroadcastOpen} onClose={() => setBroadcastOpen(false)} title="今日广播" footer={null}>
          <p>
            今天的岛务重点是 {area}。{guestMode ? '访客通道保持开放，请准备好通行牌。' : '访客通道暂停，集中整理岛内任务。'}
          </p>
          <div className="modal-actions">
            <Button onClick={() => setBroadcastOpen(false)}>收到</Button>
          </div>
        </Modal>
      </main>
    </Cursor>
  );
}
