import { useEffect, useMemo, useState } from 'react';
import {
  Alert, Anchor, Badge, Box, Button, Card, Container, Divider, Group, Loader, Paper,
  PasswordInput, Progress, SegmentedControl, Select, SimpleGrid, Stack, Stepper,
  Switch, Table, Tabs, Text, TextInput, ThemeIcon, Title,
} from '@mantine/core';
import { INDUSTRIES, PRODUCTS, SHOP, TOTALS, money, pct } from './data.js';
import { SEED_GOALS, progressOf } from './goalData.js';
import { Goals, GoalsSummary } from './Goals.jsx';

export default function App() {
  // #connect, #breakdown and #goals jump straight to those screens with a demo user (for screenshots and sharing).
  const hashStep = { '#connect': 1, '#breakdown': 2, '#goals': 3 }[window.location.hash];
  const demo = hashStep !== undefined;
  const [step, setStep] = useState(demo ? hashStep : 0);
  const [goals, setGoals] = useState(SEED_GOALS);
  const [user, setUser] = useState(
    demo
      ? { name: 'Maya Chen', email: 'maya@harborandpine.com', industry: INDUSTRIES[0] }
      : { name: '', email: '', industry: '' }
  );

  return (
    <Box bg="gray.0" mih="100vh" pb="xl">
      <Box bg="white" style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
        <Container size="md" py="sm">
          <Group justify="space-between">
            <Group gap={8}>
              <ThemeIcon size={30} radius="md" color="teal">
                <Text fw={700} c="white" size="sm">F</Text>
              </ThemeIcon>
              <Text fw={700} size="lg">FinWise</Text>
            </Group>
            {step > 0 && <Badge variant="light" color="teal">Premium trial · 14 days left</Badge>}
          </Group>
        </Container>
        {step >= 2 && (
          <Container size="md">
            <Tabs
              value={step === 3 ? 'goals' : 'breakdown'}
              onChange={(v) => setStep(v === 'goals' ? 3 : 2)}
              color="teal"
              styles={{ list: { borderBottom: 'none' }, tab: { fontSize: 15, fontWeight: 600, padding: '12px 18px' } }}
            >
              <Tabs.List>
                <Tabs.Tab value="breakdown" leftSection={<Text span size="md">▤</Text>}>Profit breakdown</Tabs.Tab>
                <Tabs.Tab
                  value="goals"
                  leftSection={<Text span size="md">◎</Text>}
                  rightSection={<Badge size="sm" circle color="teal">{goals.filter((g) => progressOf(g) < 100).length}</Badge>}
                >
                  Goals
                </Tabs.Tab>
              </Tabs.List>
            </Tabs>
          </Container>
        )}
      </Box>

      <Container size="md" pt="lg">
        {step <= 1 && (
          <Stepper active={step} onStepClick={setStep} size="sm" mb="xl" allowNextStepsSelect={false}>
            <Stepper.Step label="Create account" />
            <Stepper.Step label="Connect your data" />
            <Stepper.Step label="Your profit breakdown" />
          </Stepper>
        )}

        {step === 0 && <SignUp onDone={(u) => { setUser(u); setStep(1); }} />}
        {step === 1 && <Connect user={user} onDone={() => setStep(2)} />}
        {step === 2 && (
          <Dashboard
            user={user} onRestart={() => setStep(0)}
            goalsSummary={<GoalsSummary goals={goals} onOpen={() => setStep(3)} />}
          />
        )}
        {step === 3 && <Goals goals={goals} setGoals={setGoals} />}
      </Container>
    </Box>
  );
}

/* Screen 1 · Sign up */
function SignUp({ onDone }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', industry: null });
  const [errors, setErrors] = useState({});
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
    setErrors((e) => ({ ...e, [k]: null }));
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (form.password.length < 8) errs.password = 'Use at least 8 characters';
    if (!form.industry) errs.industry = 'Choose your industry';
    setErrors(errs);
    if (Object.keys(errs).length === 0) onDone(form);
  };

  return (
    <Paper maw={440} mx="auto" p="xl" withBorder>
      <Title order={2} mb={4}>Start your free trial</Title>
      <Text c="dimmed" size="sm" mb="lg">
        14 days of FinWise Premium. No credit card needed.
      </Text>

      <Button
        fullWidth variant="default" mb="md"
        leftSection={<Text fw={700} c="blue.6">G</Text>}
        onClick={() => onDone({ name: 'Maya Chen', email: 'maya@harborandpine.com', industry: INDUSTRIES[0] })}
      >
        Continue with Google
      </Button>
      <Divider label="or" labelPosition="center" mb="md" />

      <form onSubmit={submit}>
        <Stack gap="sm">
          <TextInput label="Your name" placeholder="Maya Chen" value={form.name} onChange={set('name')} error={errors.name} />
          <TextInput label="Work email" placeholder="maya@yourshop.com" value={form.email} onChange={set('email')} error={errors.email} />
          <PasswordInput label="Password" value={form.password} onChange={set('password')} error={errors.password} />
          <Select
            label="What kind of business do you run?"
            description="We'll tailor your dashboard to it."
            placeholder="Choose your industry"
            data={INDUSTRIES} value={form.industry} onChange={set('industry')} error={errors.industry}
          />
          <Button type="submit" fullWidth mt="sm">Create my account</Button>
        </Stack>
      </form>
    </Paper>
  );
}

/* Screen 2 · Connect your sales data */
const SOURCES = [
  { id: 'shopify', name: 'Shopify', note: 'Online store sales', color: 'green' },
  { id: 'square', name: 'Square', note: 'In-store point of sale', color: 'dark' },
  { id: 'quickbooks', name: 'QuickBooks', note: 'Accounting & costs', color: 'blue' },
];

function Connect({ user, onDone }) {
  const [source, setSource] = useState(null);
  const [done, setDone] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [accountant, setAccountant] = useState('');
  const [invited, setInvited] = useState(false);
  const [inviteError, setInviteError] = useState(null);

  useEffect(() => {
    if (!source) return;
    const t = setTimeout(() => setDone(true), 1800);
    return () => clearTimeout(t);
  }, [source]);

  const sendInvite = () => {
    if (!/^\S+@\S+\.\S+$/.test(accountant)) { setInviteError('Enter your accountant\'s email'); return; }
    setInvited(true);
  };

  const first = user.name?.split(' ')[0] || 'there';

  if (source) {
    const s = SOURCES.find((x) => x.id === source);
    return (
      <Paper maw={520} mx="auto" p="xl" withBorder ta="center">
        {!done ? (
          <Stack align="center" gap="sm" py="lg">
            <Loader color="teal" />
            <Title order={3}>Importing from {s.name}…</Title>
            <Text c="dimmed" size="sm">Matching sales to your product costs.</Text>
          </Stack>
        ) : (
          <Stack align="center" gap="sm" py="md">
            <ThemeIcon size={48} radius="xl" color="teal" variant="light"><Text fw={700}>✓</Text></ThemeIcon>
            <Title order={3}>Your data is in</Title>
            <Text c="dimmed" size="sm">
              {SHOP.transactions.toLocaleString()} transactions · {PRODUCTS.length} products · {SHOP.period.toLowerCase()}
            </Text>
            <Button size="md" mt="sm" onClick={onDone}>See where your profit comes from</Button>
          </Stack>
        )}
      </Paper>
    );
  }

  return (
    <Paper maw={560} mx="auto" p="xl" withBorder>
      <Title order={2} mb={4}>Hi {first}, let's find where your money comes from</Title>
      <Text c="dimmed" size="sm" mb="lg">
        Connect the tool you sell through. Your profit breakdown is ready in about a minute.
      </Text>

      <Stack gap="sm">
        {SOURCES.map((s) => (
          <Card key={s.id} withBorder padding="md" style={{ cursor: 'pointer' }} onClick={() => setSource(s.id)}>
            <Group justify="space-between" wrap="nowrap">
              <Group wrap="nowrap">
                <ThemeIcon size={40} radius="md" color={s.color} variant="light">
                  <Text fw={700}>{s.name[0]}</Text>
                </ThemeIcon>
                <div>
                  <Text fw={600}>{s.name}</Text>
                  <Text size="sm" c="dimmed">{s.note}</Text>
                </div>
              </Group>
              <Button variant="light" size="xs">Connect</Button>
            </Group>
          </Card>
        ))}
      </Stack>

      <Divider my="lg" />

      {!inviting && !invited && (
        <Text size="sm" ta="center">
          Someone else handles your books?{' '}
          <Anchor component="button" onClick={() => setInviting(true)}>Have your accountant do it</Anchor>
        </Text>
      )}
      {inviting && !invited && (
        <Stack gap="xs">
          <TextInput
            label="Your accountant or bookkeeper's email"
            placeholder="sam@lakesidebookkeeping.com"
            value={accountant}
            onChange={(e) => { setAccountant(e.target.value); setInviteError(null); }}
            error={inviteError}
          />
          <Button onClick={sendInvite}>Send invite</Button>
        </Stack>
      )}
      {invited && (
        <Alert color="teal" variant="light" title="Invite sent">
          We emailed {accountant} a link to connect your data. We'll let you know the moment your breakdown is ready.{' '}
          <Anchor component="button" size="sm" onClick={onDone}>Preview with sample data</Anchor>
        </Alert>
      )}
    </Paper>
  );
}

/* Screen 3 · Profit breakdown (the Aha) */
const SORTS = {
  profit: { label: 'Profit ($)', value: (p) => p.profit, fmt: (p) => money(p.profit) },
  margin: { label: 'Margin (%)', value: (p) => p.margin, fmt: (p) => pct(p.margin) },
  revenue: { label: 'Revenue', value: (p) => p.revenue, fmt: (p) => money(p.revenue) },
};

function Dashboard({ user, onRestart, goalsSummary }) {
  const [sort, setSort] = useState('profit');
  const [weekly, setWeekly] = useState(false);
  const [selected, setSelected] = useState(null);

  const ranked = useMemo(() => [...PRODUCTS].sort((a, b) => SORTS[sort].value(b) - SORTS[sort].value(a)), [sort]);
  const byMargin = [...PRODUCTS].sort((a, b) => b.margin - a.margin);
  const strongest = byMargin[0];
  const weakest = byMargin[byMargin.length - 1];
  const topRevenue = [...PRODUCTS].sort((a, b) => b.revenue - a.revenue);
  const leak = topRevenue.find((p) => p.margin < 0.25) || weakest;
  const max = Math.max(...ranked.map((p) => SORTS[sort].value(p)));
  const first = user.name?.split(' ')[0] || 'there';
  const industry = user.industry || INDUSTRIES[0];

  return (
    <Stack gap="md">
      <div>
        <Title order={2}>{first}, here's where your profit comes from</Title>
        <Text c="dimmed" size="sm">
          {SHOP.name} · {industry} · {SHOP.period}
          {!industry.startsWith('Retail: home') && ' · showing sample data for a home-goods shop'}
        </Text>
      </div>

      <Alert color="orange" variant="light" title="Your biggest opportunity">
        <b>{leak.name}</b> bring in {pct(leak.revenue / TOTALS.revenue)} of your revenue but only{' '}
        {pct(leak.profit / TOTALS.profit)} of your profit, with a {pct(leak.margin)} margin. Raising the price or
        lowering the cost here moves your bottom line more than selling more of anything else.
      </Alert>

      <SimpleGrid cols={{ base: 1, xs: 3 }}>
        <Stat label="Revenue" value={money(TOTALS.revenue)} />
        <Stat label="Gross profit" value={money(TOTALS.profit)} />
        <Stat label="Gross margin" value={pct(TOTALS.profit / TOTALS.revenue)} />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, xs: 2 }}>
        <Highlight tone="teal" label="Strongest margin" p={strongest} />
        <Highlight tone="red" label="Weakest margin" p={weakest} />
      </SimpleGrid>

      <Paper p="md" withBorder>
        <Group justify="space-between" mb="sm" wrap="wrap">
          <Title order={4}>Your products, ranked</Title>
          <SegmentedControl
            size="xs" value={sort} onChange={setSort}
            data={Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }))}
          />
        </Group>
        <Table verticalSpacing="xs" highlightOnHover>
          <Table.Tbody>
            {ranked.map((p, i) => (
              <Table.Tr
                key={p.name}
                onClick={() => setSelected(selected === p.name ? null : p.name)}
                style={{ cursor: 'pointer' }}
                bg={selected === p.name ? 'teal.0' : undefined}
              >
                <Table.Td w={28}><Text c="dimmed" size="sm">{i + 1}</Text></Table.Td>
                <Table.Td>
                  <Group gap={6} wrap="nowrap">
                    <Text size="sm" fw={500}>{p.name}</Text>
                    {p === strongest && <Badge size="xs" color="teal" variant="light">best margin</Badge>}
                    {p === weakest && <Badge size="xs" color="red" variant="light">worst margin</Badge>}
                  </Group>
                  <Progress
                    value={(SORTS[sort].value(p) / max) * 100}
                    color={p.margin < 0.25 ? 'red.4' : 'teal.5'} size="sm" mt={4}
                  />
                  {selected === p.name && (
                    <Text size="xs" c="dimmed" mt={6}>
                      {money(p.revenue)} revenue · {money(p.cost)} cost · {money(p.profit)} profit · {p.units} sold ·{' '}
                      {pct(p.margin)} margin
                    </Text>
                  )}
                </Table.Td>
                <Table.Td ta="right" w={110}><Text size="sm" fw={600}>{SORTS[sort].fmt(p)}</Text></Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
        <Text size="xs" c="dimmed" mt="xs">Tap a product to see its numbers.</Text>
      </Paper>

      {goalsSummary}

      <Paper p="md" withBorder>
        <Group justify="space-between" wrap="nowrap">
          <div>
            <Text fw={600} size="sm">Send me a weekly check-in</Text>
            <Text size="xs" c="dimmed">
              {weekly
                ? `Every Monday we'll email ${user.email || 'you'} whether your margins moved.`
                : 'See whether the changes you make move your margins.'}
            </Text>
          </div>
          <Switch checked={weekly} onChange={(e) => setWeekly(e.currentTarget.checked)} color="teal" />
        </Group>
      </Paper>

      <Text size="xs" c="dimmed" ta="center">
        Prototype with sample data ·{' '}
        <Anchor component="button" size="xs" onClick={onRestart}>Restart the flow</Anchor>
      </Text>
    </Stack>
  );
}

function Stat({ label, value }) {
  return (
    <Paper p="md" withBorder>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>{label}</Text>
      <Text size="xl" fw={700}>{value}</Text>
    </Paper>
  );
}

function Highlight({ tone, label, p }) {
  return (
    <Paper p="md" withBorder style={{ borderLeft: `4px solid var(--mantine-color-${tone}-6)` }}>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>{label}</Text>
      <Text fw={700}>{p.name}</Text>
      <Text size="sm" c={`${tone}.7`}>{pct(p.margin)} margin · {money(p.profit)} profit</Text>
    </Paper>
  );
}
