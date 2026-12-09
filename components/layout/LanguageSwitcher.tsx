'use client'

import { useEffect, useRef, useState } from 'react'
import { Globe, ChevronDown } from 'lucide-react'
import { LOCALE_COOKIE_NAME, LOCALE_COOKIE_MAX_AGE } from '@/lib/locales'

export const LOCALES = [
	{ id: 'en', code: 'gb', label: 'EN', name: 'English' },
	{ id: 'ru', code: 'ru', label: 'RU', name: 'Русский' },
	{ id: 'kk', code: 'kz', label: 'KZ', name: 'Қазақша' },
	{ id: 'ko', code: 'kr', label: 'KO', name: '한국어' },
]

// выше компонента, после LOCALES
function saveLocaleCookie(id: string) {
	document.cookie = `${LOCALE_COOKIE_NAME}=${id}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`
}

interface LanguageSwitcherProps {
	currentLang: string
}

export default function LanguageSwitcher({
	currentLang,
}: LanguageSwitcherProps) {
	const [langOpen, setLangOpen] = useState(false)
	const langRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const onClickOutside = (e: MouseEvent) => {
			if (langRef.current && !langRef.current.contains(e.target as Node)) {
				setLangOpen(false)
			}
		}
		document.addEventListener('mousedown', onClickOutside)
		return () => document.removeEventListener('mousedown', onClickOutside)
	}, [])

	const activeLocale = LOCALES.find(l => l.id === currentLang) ?? LOCALES[0]
	const otherLocales = LOCALES.filter(l => l.id !== currentLang)

	// href нужен для доступности, средней кнопки мыши и "копировать ссылку".
	// Реальный переход делает handleSelect.
	const pathFor = (id: string) => (id === 'en' ? '/' : `/${id}`)

	const handleSelect = (e: React.MouseEvent, id: string) => {
		// Ctrl/Cmd/средняя кнопка — пусть браузер откроет новую вкладку сам
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return

		e.preventDefault()
		saveLocaleCookie(id)
		setLangOpen(false)
		// Хэш (#contact) сохраняем, чтобы не терять позицию
		window.location.assign(`${pathFor(id)}${window.location.hash}`)
	}

	return (
		<div
			className='relative border-l pl-3 sm:pl-4 md:pl-6 border-neutral-200'
			ref={langRef}
		>
			<button
				type='button'
				onClick={() => setLangOpen(v => !v)}
				aria-expanded={langOpen}
				aria-controls='language-menu'
				className='flex items-center gap-1.5 text-neutral-600 hover:text-black transition cursor-pointer'
				aria-label='Change Language'
			>
				<Globe size={18} />
				<span className='hidden sm:inline font-mono text-[10px] uppercase font-bold'>
					{activeLocale.label}
				</span>
				<ChevronDown
					size={13}
					className={`transition-transform ${langOpen ? 'rotate-180' : ''}`}
				/>
			</button>

			{langOpen && (
				<div
					id='language-menu'
					role='menu'
					className='absolute right-0 top-full mt-3 w-44 sm:w-48 2xl:w-56 bg-white border border-neutral-100 rounded-sm shadow-lg overflow-hidden z-50'
				>
					{otherLocales.map(l => (
						<a
							key={l.id}
							href={pathFor(l.id)}
							role='menuitem'
							onClick={e => handleSelect(e, l.id)}
							className='flex items-center gap-3 px-4 py-3 hover:bg-neutral-50 transition-colors'
						>
							<span className='w-5 h-5 rounded-full overflow-hidden shrink-0 border border-neutral-200'>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={`/flags/${l.code}.svg`}
									alt={l.name}
									width={20}
									height={20}
									className='w-full h-full object-cover'
								/>
							</span>
							<span className='font-sans text-sm'>{l.name}</span>
						</a>
					))}
				</div>
			)}
		</div>
	)
}
