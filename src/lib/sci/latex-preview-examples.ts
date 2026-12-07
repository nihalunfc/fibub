// Example documents for the LaTeX preview tool (fibub's own text).
export const EX_BIB = String.raw`@article{shannon1948,
  author  = {Shannon, Claude E.},
  title   = {A Mathematical Theory of Communication},
  journal = {Bell System Technical Journal},
  year    = {1948},
  volume  = {27},
  pages   = {379--423}
}
@book{knuth1984,
  author    = {Knuth, Donald E.},
  title     = {The {\TeX}book},
  publisher = {Addison-Wesley},
  year      = {1984}
}
@article{euler1741,
  author  = {Euler, Leonhard},
  title   = {Solutio problematis ad geometriam situs pertinentis},
  journal = {Commentarii academiae scientiarum Petropolitanae},
  year    = {1741},
  volume  = {8},
  pages   = {128--140}
}`;

const paper = String.raw`\documentclass{article}
\usepackage{amsmath,booktabs}
\newcommand{\E}{\mathbb{E}}
\newcommand{\norm}[1]{\left\lVert #1\right\rVert}
\newtheorem{theorem}{Theorem}
\title{A Short Note on Averages}
\author{A. Student \and B. Teacher}
\date{}
\begin{document}
\maketitle

\begin{abstract}
We recall two classical facts about averages and check them on a small data set.
\end{abstract}

\section{Introduction}\label{sec:intro}
The mean of $n$ numbers $x_1,\dots,x_n$ is $\bar{x}=\frac1n\sum_{i=1}^n x_i$.
Information-theoretic ideas \cite{shannon1948} and typesetting \cite{knuth1984} both appear below.\footnote{Footnotes are collected under the paragraph.}

\section{Results}\label{sec:res}
\begin{theorem}[Linearity]\label{thm:lin}
For a random variable $X$ and constants $a,b$ we have $\E[aX+b]=a\E[X]+b$.
\end{theorem}

By Section~\ref{sec:intro} the sample mean satisfies
\begin{equation}\label{eq:mean}
  \bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i,
\end{equation}
and Equation~\eqref{eq:mean} gives the values in Table~\ref{tab:data}.

\begin{table}[h]
\centering
\caption{Three small samples.}\label{tab:data}
\begin{tabular}{lcc}
\toprule
Sample & $n$ & Mean \\
\midrule
A & 4 & 2.5 \\
B & 5 & 3.0 \\
C & \multicolumn{2}{c}{not measured} \\
\bottomrule
\end{tabular}
\end{table}

\begin{itemize}
  \item Means are sensitive to outliers.
  \item Medians are not.
\end{itemize}

\bibliographystyle{plain}
\bibliography{refs}
\end{document}
`;

const math = String.raw`\documentclass{article}
\usepackage{amsmath,amsthm}
\newtheorem{theorem}{Theorem}
\newtheorem{lemma}[theorem]{Lemma}
\title{Notes on Graphs}
\author{fibub}
\begin{document}
\maketitle
\tableofcontents

\section{Degrees}
\begin{lemma}[Handshake]\label{lem:hs}
In any finite graph $G=(V,E)$, $\sum_{v\in V}\deg v = 2|E|$.
\end{lemma}
\begin{proof}
Every edge has two ends, and each end adds one to a degree.
\end{proof}

\section{Euler's problem}
Euler \cite{euler1741} asked about walking each bridge once. By Lemma~\ref{lem:hs} the number of odd-degree vertices is even.
\begin{align}
  \sum_{v}\deg v &= 2|E| \label{eq:a}\\
  \sum_{v\ \mathrm{odd}}1 &\equiv 0 \pmod 2 \label{eq:b}
\end{align}
See \eqref{eq:a} and \eqref{eq:b}.

\bibliographystyle{plain}
\bibliography{refs}
\end{document}
`;

const report = String.raw`\documentclass{article}
\title{Lab Report}
\author{fibub}
\begin{document}
\maketitle
\section{Method}
We timed a pendulum with $\ell = 0.50\,\mathrm{m}$ and used $T = 2\pi\sqrt{\ell/g}$.
\begin{enumerate}
  \item Release at a small angle.
  \item Time ten swings.
  \item Divide by ten.
\end{enumerate}
\section{Data}
\begin{tabular}{|c|c|}
\hline
Trial & Time for 10 swings (s) \\ \hline
1 & 14.2 \\
2 & 14.1 \\ \hline
\end{tabular}

\textbf{Result.} \emph{g} comes out near $9.8\,\mathrm{m/s^2}$.
\end{document}
`;

export const EXAMPLES: Record<string, string> = { paper, math, report };
