import { useState } from 'react';
import {
  Alert, Badge, Button, Chip, Group, NumberInput, Paper, Progress, SegmentedControl,
  Select, SimpleGrid, Stack, Text, ThemeIcon, Title,
} from '@mantine/core';
import { CHANGE_TYPES, GOAL_TYPES, fmtGoal, progressOf } from './goalData.js';
import { PRODUCTS } from './data.js';

const TONE = {
  good: { color: 'teal', label: 'Working' },
  bad: { color: 'red', label: "Didn't work" },
  done: { color: 'teal', label: 'Goal hit' },
  new: { color: 'gray', label: 'First update Monday' },
};

/* Screen 4 · Goals (the Module 3 mechanic: goal progress bars) */
export function Goals({ goals, setGoals }) {
  const [adding, setAdding] = useState(false);
  const active = goals.filter((g) => progressOf(g) < 100);
  const done = goals.filter((g) => progressOf(g) >= 100);
  const closest = [...active].sort((a, b) => progressOf(b) - progressOf(a))[0];

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <div>
          <Title order={2}>Your goals</Title>
          <Text c="dimmed" size="sm">
            Set a target for a product, log what you change, and see if it worked. Updated every Monday from your sales.
          </Text>
        </div>
        {!adding && <Button onClick={() => setAdding(true)}>+ New goal</Button>}
      </Group>

      {closest && (
        <Alert color="teal" variant="light" title="This week">
          {active.length} goals in progress{done.length > 0 && ` · ${done.length} hit this month`}.{' '}
          <b>{closest.product}</b> are {Math.round(progressOf(closest))}% of the way to your goal, your closest one yet.
        </Alert>
      )}

      {adding && (
        <NewGoal
          onCancel={() => setAdding(false)}
          onSave={(g) => { setGoals((gs) => [g, ...gs]); setAdding(false); }}
        />
      )}

      <Stack gap="sm">
        {active.map((g) => <GoalCard key={g.id} g={g} />)}
      </Stack>

      {done.length > 0 && (
        <>
          <Text fw={600} size="sm" c="dimmed" mt="xs">Completed</Text>
          <Stack gap="sm">{done.map((g) => <GoalCard key={g.id} g={g} />)}</Stack>
        </>
      )}

      <Paper p="sm" withBorder bg="gray.0">
        <Text size="xs" c="dimmed" ta="center">
          Your Monday check-in email shows these goals. The more changes you log, the more FinWise learns what works for your shop.
        </Text>
      </Paper>
    </Stack>
  );
}

function GoalCard({ g }) {
  const pct = progressOf(g);
  const tone = TONE[g.result.tone];
  const isDone = pct >= 100;
  return (
    <Paper p="md" withBorder>
      <Group justify="space-between" wrap="nowrap" mb={6}>
        <div>
          <Text fw={600}>{g.product}</Text>
          <Text size="xs" c="dimmed">
            {GOAL_TYPES[g.type].label} goal: {fmtGoal(g.type, g.target)} · started at {fmtGoal(g.type, g.start)}
          </Text>
        </div>
        <Badge color={tone.color} variant={isDone ? 'filled' : 'light'}>{isDone ? '✓ Goal hit' : tone.label}</Badge>
      </Group>

      <Group gap="sm" wrap="nowrap" align="center">
        <Progress value={pct} color={g.result.tone === 'bad' ? 'orange' : 'teal'} size="lg" radius="xl" style={{ flex: 1 }} />
        <Text size="sm" fw={700} w={110} ta="right">
          {fmtGoal(g.type, g.current)} · {Math.round(pct)}%
        </Text>
      </Group>

      {g.changes.length > 0 && (
        <Group gap={6} mt="sm">
          {g.changes.map((c) => (
            <Badge key={c.what + c.when} variant="outline" color="gray" radius="sm" tt="none" fw={500}>
              {c.what} · {c.when}
            </Badge>
          ))}
        </Group>
      )}

      <Text size="sm" mt="sm" c={g.result.tone === 'bad' ? 'red.8' : 'dark.5'}>{g.result.text}</Text>
    </Paper>
  );
}

function NewGoal({ onSave, onCancel }) {
  const [product, setProduct] = useState(null);
  const [type, setType] = useState('profit');
  const [target, setTarget] = useState('');
  const [changes, setChanges] = useState([]);
  const [error, setError] = useState(null);
  const [productError, setProductError] = useState(null);

  const p = PRODUCTS.find((x) => x.name === product);
  const now = p ? { profit: p.profit / 3, sales: p.revenue / 3, margin: p.margin * 100 }[type] : null;

  const save = () => {
    if (!product) { setProductError('Choose a product'); return; }
    if (!target || target <= now) { setError(`Set a target above today's ${fmtGoal(type, now)}`); return; }
    onSave({
      id: Date.now(), product, type, start: now, target, current: now,
      changes: changes.map((what) => ({ what, when: 'Today' })),
      result: { tone: 'new', text: changes.length ? 'We\'ll show you what your changes did in Monday\'s check-in.' : 'Log a change whenever you make one, and we\'ll show you what it did.' },
    });
  };

  return (
    <Paper p="md" withBorder style={{ borderColor: 'var(--mantine-color-teal-4)' }}>
      <Title order={4} mb="sm">New goal</Title>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <Select
          label="Product" placeholder="Choose a product" data={PRODUCTS.map((x) => x.name)}
          value={product} onChange={(v) => { setProduct(v); setProductError(null); setError(null); }}
          error={productError}
        />
        <div>
          <Text size="sm" fw={500} mb={4}>What do you want to grow?</Text>
          <SegmentedControl
            fullWidth value={type} onChange={(v) => { setType(v); setError(null); }}
            data={[{ value: 'profit', label: 'Profit' }, { value: 'sales', label: 'Sales' }, { value: 'margin', label: 'Margin' }]}
          />
        </div>
      </SimpleGrid>
      {type === 'profit' && (
        <Text size="xs" c="dimmed" mt={6}>
          Recommended: profit counts both price and volume, so a sale that sells more but earns less won't look like a win.
        </Text>
      )}
      <NumberInput
        mt="sm"
        label={`Target ${GOAL_TYPES[type].label.toLowerCase()}`}
        description={now != null ? `Today: ${fmtGoal(type, now)}` : 'Pick a product to see where it is today'}
        prefix={type === 'margin' ? undefined : '$'} suffix={type === 'margin' ? '%' : undefined}
        thousandSeparator="," value={target} onChange={(v) => { setTarget(v); setError(null); }}
        error={error}
      />
      <Text size="sm" fw={500} mt="sm" mb={4}>What are you changing? <Text span c="dimmed" size="xs">(optional, pick any)</Text></Text>
      <Chip.Group multiple value={changes} onChange={setChanges}>
        <Group gap={6}>
          {CHANGE_TYPES.map((c) => <Chip key={c} value={c} size="xs" variant="outline">{c}</Chip>)}
        </Group>
      </Chip.Group>
      <Group justify="flex-end" mt="md">
        <Button variant="default" onClick={onCancel}>Cancel</Button>
        <Button onClick={save}>Start tracking</Button>
      </Group>
    </Paper>
  );
}

/* Small summary for the profit breakdown */
export function GoalsSummary({ goals, onOpen }) {
  const active = goals.filter((g) => progressOf(g) < 100).sort((a, b) => progressOf(b) - progressOf(a));
  return (
    <Paper p="md" withBorder>
      <Group justify="space-between" mb="xs" wrap="nowrap">
        <Group gap={8}>
          <ThemeIcon size={26} radius="xl" color="teal" variant="light"><Text size="sm" fw={700}>◎</Text></ThemeIcon>
          <Text fw={600}>Your goals</Text>
        </Group>
        <Button size="xs" variant="light" onClick={onOpen}>Manage goals</Button>
      </Group>
      <Stack gap={8}>
        {active.slice(0, 2).map((g) => (
          <div key={g.id}>
            <Group justify="space-between" gap="xs">
              <Text size="sm">{g.product}</Text>
              <Text size="xs" c="dimmed">{Math.round(progressOf(g))}% to {fmtGoal(g.type, g.target)} {GOAL_TYPES[g.type].label.split(' ')[0].toLowerCase()}</Text>
            </Group>
            <Progress value={progressOf(g)} color={g.result.tone === 'bad' ? 'orange' : 'teal'} size="sm" radius="xl" mt={4} />
          </div>
        ))}
      </Stack>
    </Paper>
  );
}
