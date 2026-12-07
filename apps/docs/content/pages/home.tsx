import { Button, Column, Heading, Text } from '@umami/react-zen';
import { Link } from '@umami/shiso/components';
import { BrushStrokeBackground } from '../../app/components/BrushStrokeBackground';

export const frontmatter = {
  title: 'Zen',
  description: 'Umami’s design system for building consistent interfaces.',
};

export default function HomePage() {
  return (
    <div className="zen-home">
      <BrushStrokeBackground />
      <Column
        className="zen-home-content"
        alignItems="center"
        justifyContent="center"
        gap="6"
        paddingY="12"
        paddingX="6"
        maxWidth="720px"
        marginX="auto"
      >
        <Heading as="h1" weight="normal" align="center" className="zen-home-title">
          zen.
        </Heading>
        <Text
          size="lg"
          color="muted"
          align="center"
          style={{ maxWidth: '600px', textWrap: 'balance' }}
        >
          Umami’s design system for building consistent interfaces.
        </Text>
        <Button render={<Link to="/docs" />} nativeButton={false}>
          Read the docs
        </Button>
      </Column>
    </div>
  );
}
