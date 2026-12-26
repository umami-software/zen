import { Box, Button, Column, Heading, Row, Text, useTheme } from '@umami/react-zen';
import { Moon, Sun } from 'lucide-react';
import { AccentPaletteSwitcher } from '../../app/components/AccentPaletteSwitcher';
import { BasePaletteSwitcher } from '../../app/components/BasePaletteSwitcher';
import { PlaygroundExample } from '../../app/examples';

export const frontmatter = {
  title: 'Playground',
  description: 'Experiment with CSS variables to customize the look and feel of Zen components.',
};

export default function PlaygroundPage() {
  const { theme, setTheme } = useTheme();

  return (
    <Box paddingY="8">
      <Column gap="6" maxWidth="980px" marginX="auto">
        <Column gap="2" maxWidth="600px">
          <Heading as="h1" size="4xl" weight="bold">
            Playground
          </Heading>
          <Text size="lg" color="muted">
            Experiment with CSS variables to customize the look and feel of Zen components. Changes
            are applied in real-time to the preview panel.
          </Text>
        </Column>
        <Row justifyContent="flex-end" alignItems="center" gap="4" wrap="wrap">
          <Row alignItems="center" gap="2">
            <Text size="sm" color="muted">
              Base palette
            </Text>
            <BasePaletteSwitcher />
          </Row>
          <Row alignItems="center" gap="2">
            <Text size="sm" color="muted">
              Theme
            </Text>
            <Button
              variant="outline"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Moon /> : <Sun />}
            </Button>
          </Row>
        </Row>
        <Row justifyContent="flex-end" alignItems="center" gap="2" wrap="wrap">
          <Text size="sm" color="muted">
            Accent palette
          </Text>
          <AccentPaletteSwitcher />
        </Row>
        <PlaygroundExample />
      </Column>
    </Box>
  );
}
