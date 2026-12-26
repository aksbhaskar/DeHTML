import { render, screen, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Header from './Header'
import Footer from './Footer'
import TabBar from './TabBar'
import StatsPanel from './StatsPanel'
import * as textTools from '../utils/textTools'
import ToastContainer from './ToastContainer'
import { ToastProvider, useToast } from '../context/ToastContext'

const ToastHarness = () => {
  const { addToast } = useToast()
  return <button onClick={() => addToast('Hello', 'success')}>Add toast</button>
}

describe('shared components', () => {
  it('renders header and footer content', () => {
    render(<><Header /><Footer /></>)
    expect(screen.getByText('DeHTML Suite')).toBeInTheDocument()
    expect(screen.getByText('Advanced Web Developer Utilities')).toBeInTheDocument()
    expect(screen.getByText('Legacy Version').closest('a')).toHaveAttribute('href', './legacy/index.html')
    expect(screen.getByText('GitHub Repo')).toHaveAttribute('href', 'https://github.com/AaqibhafeezKhan/DeHTML')
  })

  it('renders tab bar and handles changes', () => {
    const onChange = vi.fn()
    render(<TabBar tabs={[{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }]} active="a" onChange={onChange} />)
    expect(screen.getByRole('tab', { name: 'Alpha' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Beta' }))
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('renders stats and zero counts for whitespace', () => {
    const { rerender } = render(<ToastProvider><StatsPanel text={'Hello world\nfrom DeHTML'} /></ToastProvider>)
    expect(screen.getByText('23')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    rerender(<ToastProvider><StatsPanel text="   " /></ToastProvider>)
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getAllByText('0').length).toBe(2)
    rerender(<ToastProvider><StatsPanel text="" /></ToastProvider>)
    expect(screen.queryByText('Characters')).not.toBeInTheDocument()
  })

  it('reuses statistics until the output changes', () => {
    const count = vi.spyOn(textTools, 'getTextStatistics')
    try {
      const panel = text => <ToastProvider><StatsPanel text={text} /></ToastProvider>
      const { rerender } = render(panel('one two'))
      count.mockClear()
      rerender(panel('one two'))
      expect(count).not.toHaveBeenCalled()

      rerender(panel('one\ntwo'))
      expect(count).toHaveBeenCalledWith('one\ntwo')
      expect(screen.getAllByText('2')).toHaveLength(2)
    } finally {
      count.mockRestore()
    }
  })

  it('adds and expires a toast', () => {
    vi.useFakeTimers()
    try {
      render(<ToastProvider><ToastHarness /><ToastContainer /></ToastProvider>)
      fireEvent.click(screen.getByRole('button', { name: 'Add toast' }))
      expect(screen.getByText('Hello')).toBeInTheDocument()
      act(() => vi.advanceTimersByTime(3000))
      expect(screen.queryByText('Hello')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})
