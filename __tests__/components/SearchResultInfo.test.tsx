
import { render } from '@testing-library/react';
import {SearchResultInfo} from "@/components/SearchResultInfo";

describe('SearchResultInfo', () => {
  test('両方ゼロの場合、件数のみが表示される', () => {
    const { container } = render(<SearchResultInfo totalCount={0} currentResults={0} />);
    expect(container).toHaveTextContent('0件');
    expect(container).not.toHaveTextContent('0件 / 0件');
  });

  test('両方が同じ数の場合、全件数と現在読み込んだ件数の両方が表示される', () => {
    const { container } = render(<SearchResultInfo totalCount={50} currentResults={50} />);
    expect(container).toHaveTextContent('50件');
    expect(container).toHaveTextContent('50件 / 50件');
  });

  test('currentResult < totalCountの場合、全件数と現在読み込んだ件数の両方が表示される', () => {
    const { container } = render(<SearchResultInfo totalCount={100} currentResults={30} />);
    expect(container).toHaveTextContent('100件');
    expect(container).toHaveTextContent('30件 / 100件');
  });
});