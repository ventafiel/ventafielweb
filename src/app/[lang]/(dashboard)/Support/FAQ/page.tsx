'use client'

// Component Imports
import FAQ from '@/views/faq/faq'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

const FAQPage = () => {
  const params = useParams()

  const faqData = [
    {
      id: TraduccionPages(params)?.FrequentlyAskedQuestions.ID1,
      title: TraduccionPages(params).FrequentlyAskedQuestions.ID1.title,
      subtitle: TraduccionPages(params).FrequentlyAskedQuestions.ID1.subtitle,
      icon: 'tabler-users',
      questionsAnswers: [
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id1,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id1.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id1.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id2,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id2.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id2.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id3,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id3.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id3.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id4,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id4.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID1.questionsAnswers.id4.answer
        }
      ]
    },
    {
      id: TraduccionPages(params)?.FrequentlyAskedQuestions.ID2,
      title: TraduccionPages(params).FrequentlyAskedQuestions.ID2.title,
      subtitle: TraduccionPages(params).FrequentlyAskedQuestions.ID2.subtitle,
      icon: 'tabler-report',
      questionsAnswers: [
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id1,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id1.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id1.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id2,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id2.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id2.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id3,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id3.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id3.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id4,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id4.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID2.questionsAnswers.id4.answer
        }
      ]
    },
    {
      id: TraduccionPages(params)?.FrequentlyAskedQuestions.ID3,
      title: TraduccionPages(params).FrequentlyAskedQuestions.ID3.title,
      subtitle: TraduccionPages(params).FrequentlyAskedQuestions.ID3.subtitle,
      icon: 'tabler-brand-producthunt',
      questionsAnswers: [
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID3.questionsAnswers.id1,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID3.questionsAnswers.id1.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID3.questionsAnswers.id1.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID3.questionsAnswers.id2,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID3.questionsAnswers.id2.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID3.questionsAnswers.id2.answer
        }
      ]
    },
    {
      id: TraduccionPages(params)?.FrequentlyAskedQuestions.ID4,
      title: TraduccionPages(params).FrequentlyAskedQuestions.ID4.title,
      subtitle: TraduccionPages(params).FrequentlyAskedQuestions.ID4.subtitle,
      icon: 'tabler-database-export',
      questionsAnswers: [
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id1,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id1.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id1.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id2,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id2.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id2.answer
        },
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id3,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id3.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID4.questionsAnswers.id3.answer
        }
      ]
    },
    {
      id: TraduccionPages(params)?.FrequentlyAskedQuestions.ID5,
      title: TraduccionPages(params).FrequentlyAskedQuestions.ID5.title,
      subtitle: TraduccionPages(params).FrequentlyAskedQuestions.ID5.subtitle,
      icon: 'tabler-user-question',
      questionsAnswers: [
        {
          id: TraduccionPages(params).FrequentlyAskedQuestions.ID5.questionsAnswers.id1,
          question: TraduccionPages(params).FrequentlyAskedQuestions.ID5.questionsAnswers.id1.question,
          answer: TraduccionPages(params).FrequentlyAskedQuestions.ID5.questionsAnswers.id1.answer
        }
      ]
    }
  ]

  return <FAQ data={faqData} />
}

export default FAQPage
