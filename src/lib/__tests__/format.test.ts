import { h, janela } from '../format';

it('formata minutos', () => {
  expect(h(45)).toBe('45 min');
  expect(h(60)).toBe('1h');
  expect(h(70)).toBe('1h10');
  expect(h(125)).toBe('2h05');
  expect(h(-3)).toBe('0 min');
});

it('formata janelas', () => {
  expect(janela('21:30', '7:00', 'às')).toBe('21:30 às 7:00');
});
