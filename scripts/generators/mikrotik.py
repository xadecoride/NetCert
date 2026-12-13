"""MikroTik MTCNA generator (seeded, deterministic)."""

import random

from generators.common import (
    EXAMS,
    Question,
    make_multiple_choice,
    make_simlet,
    make_single_choice,
    pick_n,
    shuffle_options,
    unique_questions,
)
from generators.mikrotik_pools import (
    MTCNA_COMMANDS,
    MTCNA_SCENARIOS,
    MTCNA_SECTIONS,
    MTCNA_SIMLETS,
    MTCNA_TERMS,
)


def _section_meta(section_key: str):
    return MTCNA_SECTIONS[section_key]


def _same_section(pool, section_key, exclude_value, idx):
    vals = [item[idx] for item in pool if item[2] == section_key and item[idx] != exclude_value]
    return vals


def gen_terms_definition(rng: random.Random, count: int) -> list[Question]:
    out = []
    templates = [
        "What is the term for {definition}?",
        "Which term describes {definition}?",
    ]
    for term, definition, section_key in rng.sample(MTCNA_TERMS, min(count, len(MTCNA_TERMS))):
        section, weight = _section_meta(section_key)
        body = rng.choice(templates).format(definition=definition.lower().rstrip("."))
        wrong_pool = _same_section(MTCNA_TERMS, section_key, term, 0)
        if len(wrong_pool) < 3:
            wrong_pool = [t for t, _, _ in MTCNA_TERMS if t != term]
        wrongs = pick_n(wrong_pool, rng, 3, exclude=term)
        options, _ = shuffle_options([(term, True)] + [(w, False) for w in wrongs], rng)
        out.append(make_single_choice(EXAMS["mtcna"], body, options, f"{term}: {definition}", section, weight, 2, "remember"))
    return out


def gen_terms_meaning(rng: random.Random, count: int) -> list[Question]:
    out = []
    templates = [
        "What is {term}?",
        "Which statement best describes {term}?",
    ]
    for term, definition, section_key in rng.sample(MTCNA_TERMS, min(count, len(MTCNA_TERMS))):
        section, weight = _section_meta(section_key)
        body = rng.choice(templates).format(term=term)
        wrong_pool = _same_section(MTCNA_TERMS, section_key, definition, 1)
        if len(wrong_pool) < 3:
            wrong_pool = [d for _, d, _ in MTCNA_TERMS if d != definition]
        wrongs = pick_n(wrong_pool, rng, 3, exclude=definition)
        options, _ = shuffle_options([(definition, True)] + [(w, False) for w in wrongs], rng)
        out.append(make_single_choice(EXAMS["mtcna"], body, options, f"{term}: {definition}", section, weight, 2, "remember"))
    return out


def gen_commands(rng: random.Random, count: int) -> list[Question]:
    out = []
    pool = list(MTCNA_COMMANDS)
    seen = set()
    attempts = 0
    while len(out) < count and attempts < count * 10:
        attempts += 1
        cmd, desc, section_key = rng.choice(pool)
        section, weight = _section_meta(section_key)
        if rng.random() < 0.5:
            body = f"What does the RouterOS command '{cmd}' do?"
            correct = desc.capitalize()
            wrong_pool = [d.capitalize() for _, d, _ in pool if d != desc]
        else:
            body = f"Which RouterOS command {desc}?"
            correct = cmd
            wrong_pool = [c for c, _, _ in pool if c != cmd]
        if body in seen:
            continue
        seen.add(body)
        wrongs = pick_n(wrong_pool, rng, 3, exclude=correct)
        options, _ = shuffle_options([(correct, True)] + [(w, False) for w in wrongs], rng)
        out.append(make_single_choice(EXAMS["mtcna"], body, options, f"'{cmd}' {desc}.", section, weight, 3, "understand"))
    return out


def gen_scenarios(rng: random.Random, count: int) -> list[Question]:
    out = []
    for scenario, condition, result, section_key in rng.sample(MTCNA_SCENARIOS, min(count, len(MTCNA_SCENARIOS))):
        section, weight = _section_meta(section_key)
        body = f"{scenario}\n{condition}\nWhat is the most likely result or action?"
        wrongs = pick_n([r for _, _, r, _ in MTCNA_SCENARIOS], rng, 3, exclude=result)
        options, _ = shuffle_options([(result, True)] + [(w, False) for w in wrongs], rng)
        out.append(make_single_choice(
            EXAMS["mtcna"], body, options,
            f"Given {scenario} and {condition}, the result is: {result}",
            section, weight, 3, "analyze",
        ))
    return out


def gen_simlets(rng: random.Random) -> list[Question]:
    out = []
    for output, question, options, explanation, section_key in MTCNA_SIMLETS:
        section, weight = _section_meta(section_key)
        opts = list(options)
        rng.shuffle(opts)
        out.append(make_simlet(EXAMS["mtcna"], question, output, opts, explanation, section, weight, 4, "analyze"))
    return out


def gen_categorical(rng: random.Random, count: int) -> list[Question]:
    out = []
    by_section: dict[str, list[str]] = {}
    for term, _d, sec in MTCNA_TERMS:
        by_section.setdefault(sec, []).append(term)
    sections = [s for s, terms in by_section.items() if len(terms) >= 4]
    seen = set()
    attempts = 0
    while len(out) < count and attempts < count * 20:
        attempts += 1
        section_key = rng.choice(sections)
        section, weight = _section_meta(section_key)
        in_sec = by_section[section_key]
        out_sec = [t for s2, terms in by_section.items() if s2 != section_key for t in terms]
        choose_three = rng.random() < 0.5
        n_correct = 3 if choose_three else 2
        corrects = pick_n(in_sec, rng, n_correct)
        body = f"Which of the following are {section_key} concepts? (Choose {'three' if choose_three else 'two'}.)"
        if body in seen:
            continue
        seen.add(body)
        wrongs = pick_n(out_sec, rng, 4, exclude=corrects)
        options, _ = shuffle_options([(c, True) for c in corrects] + [(w, False) for w in wrongs], rng)
        # shuffle_options preserves correctness flags; make_multiple_choice needs 2-3 correct of 6-7 options
        options = [(t, c) for t, c in options][:6]
        if sum(1 for _, c in options if c) != n_correct:
            continue
        out.append(make_multiple_choice(
            EXAMS["mtcna"], body, options,
            f"{', '.join(corrects)} belong to {section_key}.",
            section, weight, 3, "analyze",
        ))
    return out


def generate_mtcna(total: int = 120, seed: int = 42) -> list[Question]:
    rng = random.Random(seed)
    questions: list[Question] = []
    questions += gen_terms_definition(rng, 50)
    questions += gen_terms_meaning(rng, 30)
    questions += gen_commands(rng, 28)
    questions += gen_scenarios(rng, 10)
    questions += gen_simlets(rng)
    questions += gen_categorical(rng, 28)
    questions = unique_questions(questions)
    if len(questions) > total:
        questions = rng.sample(questions, total)
    return questions
