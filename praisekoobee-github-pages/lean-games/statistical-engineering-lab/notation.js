// Keep mathematical expressions in this registry. Never pass worksheet text to KaTeX.
const tex=String.raw
const mean=['Sample mean',tex`\bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i`]
const variance=['Sample variance',tex`s^2=\frac{\sum_{i=1}^{n}(x_i-\bar{x})^2}{n-1}`]
const se=['Standard error',tex`\operatorname{SE}(\bar{x})=\frac{s}{\sqrt n}`]
const ci=['Confidence interval for μ',tex`\bar{x}\pm t_{1-\alpha/2,\,n-1}\frac{s}{\sqrt{n}}`]
const terms=tex`$x_i$ is reading $i$, $n$ is the number of complete readings and $s$ is the sample standard deviation.`
const cross=['Centered product sum',tex`S_{xy}=\sum_{i=1}^{n}(x_i-\bar{x})(y_i-\bar{y})`]
const pairs=tex`Each $(x_i,y_i)$ is a matched pair. $S_{xx}$ and $S_{yy}$ are the centered sums of squares for the two variables. Bars denote sample means.`
const formulas=[
 [tex`The factor $X$ defines the groups and $y_{ij}$ is response $Y$ for observation $i$ in group $j$. For $k$ groups, $n_j$ is the size of group $j$ and $N=\sum_j n_j$. The null hypothesis is equal population means. The alternative is that at least one differs. Assume independent errors with similar variances and approximately normal distributions.`,
 ['Null hypothesis',tex`H_0:\mu_1=\cdots=\mu_k`],
 ['Between groups',tex`\mathrm{SS}_B=\sum_{j=1}^{k}n_j(\bar{y}_j-\bar{y})^2`],
 ['Within groups',tex`\mathrm{SS}_E=\sum_{j=1}^{k}\sum_{i=1}^{n_j}(y_{ij}-\bar{y}_j)^2`],
 ['Test statistic',tex`F=\frac{\mathrm{SS}_B/(k-1)}{\mathrm{SS}_E/(N-k)}`]],
 [terms+tex` For the median, $x_{(i)}$ is the $i$th smallest reading. Variance requires $n\ge2$ and has squared measurement units.`,mean,variance,['Sample standard deviation',tex`s=\sqrt{s^2}`],se,
 ['Median · odd sample size',tex`\tilde{x}=x_{((n+1)/2)}`],
 ['Median · even sample size',tex`\tilde{x}=\frac{x_{(n/2)}+x_{(n/2+1)}}{2}`]],
 [tex`$k$ is the bin count, $h$ is the width and $b_j$ is a bin boundary. The indicator is one when the condition holds and zero otherwise. Include the maximum in the last bin. Constant data use one bin.`,
 ['Sturges rule',tex`k=\lceil1+\log_2 n\rceil`],['Bin width for varying data',tex`h=\frac{x_{\max}-x_{\min}}{k}`],
 ['Frequency',tex`f_j=\sum_{i=1}^{n}\mathbf{1}\{b_{j-1}\le x_i<b_j\}`]],
 [tex`$Q_1$ and $Q_3$ are the first and third quartiles of response $Y$ within each level of factor $X$. Whiskers stop at the most extreme observations inside the fences.`,
 ['Interquartile range',tex`\mathrm{IQR}=Q_3-Q_1`],['Lower fence',tex`L=Q_1-1.5\,\mathrm{IQR}`],['Upper fence',tex`U=Q_3+1.5\,\mathrm{IQR}`]],
 [tex`$y_{ij}$ is reading $i$ in group $j$ and $n_j$ is the number of readings in that group. The horizontal axis is the factor $X$ and the vertical axis is the response $Y$. Horizontal offsets separate ties.`,
 ['Observation',tex`(j,y_{ij})`],['Group mean',tex`\bar{y}_j=\frac{1}{n_j}\sum_{i=1}^{n_j}y_{ij}`]],
 [pairs,cross,['Pearson correlation',tex`r=\frac{S_{xy}}{\sqrt{S_{xx}S_{yy}}}`],['Range',tex`-1\le r\le1`]],
 [terms+tex` The target is $\mu_0$. The critical value uses $n-1$ degrees of freedom and significance level $\alpha$.`,
 ['Two-sided hypotheses',tex`H_0:\mu=\mu_0\quad H_1:\mu\ne\mu_0`],se,['Test statistic',tex`t=\frac{\bar{x}-\mu_0}{s/\sqrt n}`],ci],
 [pairs,cross,['Slope',tex`b_1=\frac{S_{xy}}{S_{xx}}`],['Intercept',tex`b_0=\bar{y}-b_1\bar{x}`],['Predicted response',tex`\hat{y}=b_0+b_1x`],['Coefficient of determination',tex`R^2=1-\frac{\sum_i(y_i-\hat{y}_i)^2}{\sum_i(y_i-\bar y)^2}`]],
 [terms+tex` The interval uses the Student $t$ quantile with $n-1$ degrees of freedom. Confidence is $1-\alpha$. Exact coverage assumes independent normal readings.`,mean,variance,se,ci],
 [tex`$x_{(i)}$ is the $i$th ordered reading. $\Phi$ is the standard normal cumulative distribution function. $A^2$ weights tail discrepancies. The adjusted statistic is used for the approximate $p$-value.`,
 ['Normal null model',tex`H_0:X\sim\mathcal{N}(\mu,\sigma^2)`],
 ['Fitted cumulative probability',tex`F_i=\Phi\left(\frac{x_{(i)}-\bar{x}}{s}\right)`],
 ['Weighted log term',tex`w_i=(2i-1)\ln[F_i(1-F_{n+1-i})]`],
 ['Anderson–Darling statistic',tex`A^2=-n-\frac{1}{n}\sum_{i=1}^{n}w_i`],
 ['Sample-size adjustment',tex`A^{2*}=A^2\left(1+\frac{0.75}{n}+\frac{2.25}{n^2}\right)`]]
]
const math=(code,displayMode=false)=>katex.renderToString(code,{displayMode,trust:false})
const inline=s=>s.replace(/\$([^$]+)\$/g,(_,code)=>math(code))
export function foundation(k){
 const [legend,...entries]=formulas[k]
 return '<div class="equations">'+entries.map(([name,code])=>'<div><strong>'+inline(name)+'</strong>'+math(code,true)+'</div>').join('')+'</div><p>'+inline(legend)+'</p>'
}
const symbols={'Mean':tex`\bar x`,'StDev':'s','SE Mean':tex`\mathrm{SE}(\bar x)`,'Q1':'Q_1','Q3':'Q_3','Median':tex`\tilde x`,'P':'p','F':'F','T':'t','A²':'A^2','Adjusted A²':'A^{2*}','Approx. P':'p','α':tex`\alpha`,'Slope':'b_1','Intercept':'b_0','R² (%)':tex`R^2\,(\%)`,'Pearson r':'r'}
export function heading(label){
 return Object.hasOwn(symbols,label)?'<span title="'+label+'">'+math(symbols[label])+'</span>':label
}

formulas.push(
 [tex`$Y$ is wall thickness and $X$ identifies the two shifts. Each sample has size $n_j$, mean $\bar y_j$ and standard deviation $s_j$. Test $H_0:\mu_1-\mu_2=\Delta_0$ against a two-sided alternative. Use independent, approximately normal samples.`,
 ['Variance contributions',tex`v_j=\frac{s_j^2}{n_j}`],
 ['Welch statistic',tex`t=\frac{\bar y_1-\bar y_2-\Delta_0}{\sqrt{v_1+v_2}}`],
 ['Degrees of freedom',tex`\nu=\frac{(v_1+v_2)^2}{v_1^2/(n_1-1)+v_2^2/(n_2-1)}`],
 ['Confidence interval',tex`\bar y_1-\bar y_2\pm t_{1-\alpha/2,\nu}\sqrt{v_1+v_2}`]],
 [tex`$d_i$ is the difference for pair $i$. For $n$ independent pairs, test $H_0:\mu_d=\Delta_0$ against $H_1:\mu_d\ne\Delta_0$. The test uses $n-1$ degrees of freedom and the sample standard deviation of the differences $s_d$.`,
 ['Within-pair difference',tex`d_i=y_{1i}-y_{2i}`],['Average difference',tex`\bar d=\frac{1}{n}\sum_{i=1}^{n}d_i`],
 ['Paired statistic',tex`t=\frac{\bar d-\Delta_0}{s_d/\sqrt n}`],['Confidence interval',tex`\bar d\pm t_{1-\alpha/2,n-1}\frac{s_d}{\sqrt n}`]],
 [tex`$\sigma$ is the known population standard deviation. $\bar y$ is the mean of $n$ readings. The critical value $z_{1-\alpha/2}$ comes from the standard normal distribution.`,
 ['Two-sided hypotheses',tex`H_0:\mu=\mu_0\quad H_1:\mu\ne\mu_0`],['Test statistic',tex`Z=\frac{\bar y-\mu_0}{\sigma/\sqrt n}`],['Confidence interval',tex`\bar y\pm z_{1-\alpha/2}\frac{\sigma}{\sqrt n}`]]
)

formulas.push(
 [tex`$x$ counts rejects in $n$ trials. Test $H_0:p=p_0$ against $H_1:p\ne p_0$. For the Wilson interval let $z=z_{1-\alpha/2}$. The bounds are the center plus or minus the half-width.`,
 ['Observed proportion',tex`\hat p=\frac{x}{n}`],
 ['Score statistic',tex`Z=\frac{\hat p-p_0}{\sqrt{p_0(1-p_0)/n}}`],
 ['Wilson center',tex`c=\frac{\hat p+z^2/(2n)}{1+z^2/n}`],
 ['Wilson half-width',tex`h=\frac{z\sqrt{\hat p(1-\hat p)/n+z^2/(4n^2)}}{1+z^2/n}`]],
 [tex`$x_j$ of $n_j$ tubes are rejected on line $j$. Test $H_0:p_1=p_2$ against $H_1:p_1\ne p_2$. Fisher’s two-sided test sums conditional probabilities no greater than the observed table probability, with $K=x_1+x_2$.`,
 ['Rejection rates',tex`\hat p_j=\frac{x_j}{n_j},\quad D=\hat p_1-\hat p_2`],
 ['Separate variance estimates',tex`V=\sum_{j=1}^{2}\frac{\hat p_j(1-\hat p_j)}{n_j}`],
 ['Normal test and interval',tex`Z=\frac{D}{\sqrt V},\quad D\pm z_{1-\alpha/2}\sqrt V`],
 ['Conditional probability',tex`P(X_1=x)=\frac{\binom{n_1}{x}\binom{n_2}{K-x}}{\binom{n_1+n_2}{K}}`]]
)

formulas.push(
 [tex`For $n$ independent normal readings $Y_i$, let $\nu=n-1$. Test $H_0:\sigma=\sigma_0$ against $H_1:\sigma\ne\sigma_0$. Quantile subscripts are lower-tail probabilities.`,
 ['Sample variance',tex`s^2=\frac{\sum_{i=1}^n(Y_i-\bar Y)^2}{\nu}`],
 ['Test statistic',tex`\chi^2=\frac{\nu s^2}{\sigma_0^2}`],
 ['Interval for standard deviation',tex`\left[\sqrt{\frac{\nu s^2}{\chi^2_{1-\alpha/2,\nu}}},\sqrt{\frac{\nu s^2}{\chi^2_{\alpha/2,\nu}}}\right]`]],
 [tex`Factor $X$ defines samples 1 and 2 of response $Y$. Test $H_0:\sigma_1/\sigma_2=r_0$ against $H_1:\sigma_1/\sigma_2\ne r_0$. Let $\nu_i=n_i-1$ and $F_p$ denote the quantile with degrees of freedom $(\nu_1,\nu_2)$.`,
 ['Estimate and test statistic',tex`R=\frac{s_1}{s_2},\qquad F=\left(\frac{R}{r_0}\right)^2`],
 ['Interval for the ratio',tex`\left[\frac{R}{\sqrt{F_{1-\alpha/2}}},\frac{R}{\sqrt{F_{\alpha/2}}}\right]`]],
 [tex`Factor $X$ has $g$ levels with $N$ total responses. Test $H_0:\sigma_1=\cdots=\sigma_g$. Define $Z_{ij}=|Y_{ij}-\widetilde Y_i|$ using each group median. Let $\nu_i=n_i-1$ and $d=N-g$. For simultaneous normal intervals replace $\alpha$ by $\alpha/g$ in the one-sample interval.`,
 ['Levene statistic',tex`W=\frac{d}{g-1}\frac{\sum_i n_i(\bar Z_i-\bar Z)^2}{\sum_{i,j}(Z_{ij}-\bar Z_i)^2}`],
 ['Pooled variance',tex`s_p^2=\frac{\sum_i\nu_i s_i^2}{d}`],
 ['Bartlett statistic',tex`B=\frac{d\ln s_p^2-\sum_i\nu_i\ln s_i^2}{1+\frac{\sum_i1/\nu_i-1/d}{3(g-1)}}`]]
)

formulas.push([tex`For wall thickness $Y$, test $H_0:\mu=\mu_0$ against $H_1:\mu\ne\mu_0$. Let $\Delta=\mu-\mu_0$, $c=z_{1-\alpha/2}$ and $\Phi$ be the standard normal cumulative distribution function. Choose the smallest integer $n$ meeting the power target.`,
 ['Standardized shift',tex`\lambda=\frac{\Delta\sqrt n}{\sigma}`],
 ['Two-sided power',tex`1-\beta=\Phi(\lambda-c)+\Phi(-\lambda-c)`]])

for(const [design,eq] of [
 [tex`For wall thickness $Y$, $\Delta=\mu-\mu_0$ measures departure from target. Use a planning value for $\sigma$.`,tex`\nu=n-1,\quad\lambda=\frac{\Delta\sqrt n}{\sigma}`],
 [tex`Setup $X$ defines two independent groups of $n$ tubes each. For wall thickness $Y$, $\Delta=\mu_1-\mu_2$ and $\sigma$ is the common within-group standard deviation.`,tex`\nu=2n-2,\quad\lambda=\frac{\Delta}{\sigma}\sqrt{\frac n2}`],
 [tex`For gages $X$ and readings $Y$, let $D_i=Y_{iA}-Y_{iB}$ and $\Delta=E[D_i]$. Use $n$ independent pairs and the standard deviation $\sigma_D$ of their differences.`,tex`\nu=n-1,\quad\lambda=\frac{\Delta\sqrt n}{\sigma_D}`]
])formulas.push([design+tex` Test $H_0:\Delta=0$ against $H_1:\Delta\ne0$. Here $F_{\nu,\lambda}$ is the noncentral t cumulative distribution function.`,
 ['Degrees of freedom and noncentrality',eq],
 ['Critical value',tex`c=t_{1-\alpha/2,\nu}`],
 ['Two-sided power',tex`1-\beta=F_{\nu,\lambda}(-c)+1-F_{\nu,\lambda}(c)`]])

for(const two of [false,true])formulas.push([
 tex`Let $p$ be the comparison rate and $b$ the reference rate. Use $n$ per sample, $z=z_{1-\alpha/2}$ and $h=\sqrt n(p-b)$. The normal approximation uses the standard normal CDF $\Phi$.`,
 ['Null and alternative scales',two?tex`m=(p+b)/2,\quad c=z\sqrt{2m(1-m)},\quad s=\sqrt{p(1-p)+b(1-b)}`:tex`c=z\sqrt{b(1-b)},\quad s=\sqrt{p(1-p)}`],
 ['Two-sided power',tex`1-\beta\approx\Phi((h-c)/s)+\Phi((-h-c)/s)`]])
for(const two of [false,true])formulas.push([
 tex`Let $r$ be the standard deviation ratio. For $H_0:r=1$, use the null CDF $G$ with $\nu=n-1$ degrees of freedom per sample. Set $L=G^{-1}(\alpha/2)$ and $U=G^{-1}(1-\alpha/2)$.`,
 ['Ratio and reference distribution',two?tex`r=\sigma_1/\sigma_2,\quad G=F_{\nu,\nu}\ \text{CDF}`:tex`r=\sigma/\sigma_0,\quad G=\chi^2_\nu\ \text{CDF}`],
 ['Two-sided power',tex`1-\beta=G(L/r^2)+1-G(U/r^2)`]])
formulas.push([tex`For factor $X$ with $g$ levels and response $Y$, let $\Delta=\max_i\mu_i-\min_i\mu_i$. Use $n$ independent units per level and common spread $\sigma$. Intermediate means lie midway between the extremes. Let $G_\lambda$ be the noncentral F CDF.`,
 ['Degrees of freedom',tex`u=g-1,\qquad v=g(n-1)`],
 ['Noncentrality and power',tex`\lambda=\frac{n\Delta^2}{2\sigma^2},\quad 1-\beta=1-G_\lambda(F_{1-\alpha;u,v})`]])

formulas.push(
 [tex`For observations $Y_i$ in time order, use moving ranges of length two. The first range ends at observation 2. Each pair of limits gives the lower and upper control limits around its center.`,
 ['Moving range',tex`MR_i=|Y_i-Y_{i-1}|,\quad \hat\sigma=\overline{MR}/d_2(2)`],
 ['Individuals',tex`\bar Y\pm3\hat\sigma`],
 ['Moving range limits',tex`0,\quad\overline{MR}+3d_3(2)\hat\sigma`]],
 [tex`For equal subgroups of size $n$, $\bar{\bar Y}$ is the grand mean. The constants $d_2$ and $d_3$ are the mean and standard deviation of the range of $n$ independent standard normal readings.`,
 ['Within-group range',tex`R_i=\max_j Y_{ij}-\min_j Y_{ij},\quad\hat\sigma=\bar R/d_2(n)`],
 ['Mean limits',tex`\bar{\bar Y}\pm3\hat\sigma/\sqrt n`],
 ['Range limits',tex`\max(0,\bar R-3d_3(n)\hat\sigma),\quad\bar R+3d_3(n)\hat\sigma`]],
 [tex`For subgroup size $n$, let $\bar S$ be the average sample standard deviation and $\bar{\bar Y}$ the grand mean. Truncate a negative lower dispersion limit at zero.`,
 ['Sample standard deviation',tex`S_i=\sqrt{\frac{\sum_j(Y_{ij}-\bar Y_i)^2}{n-1}}`],
 ['Bias correction',tex`c_4=\sqrt{\frac{2}{n-1}}\frac{\Gamma(n/2)}{\Gamma((n-1)/2)},\quad\hat\sigma=\bar S/c_4`],
 ['Mean limits',tex`\bar{\bar Y}\pm3\hat\sigma/\sqrt n`],
 ['Standard deviation limits',tex`\bar S\pm3\hat\sigma\sqrt{1-c_4^2}`]])

for(const [definition,value,center,sd] of [
 [tex`With $d_i$ rejected among $n_i$ inspected, $\bar p=\sum_i d_i/\sum_i n_i$. Cap the upper limit at 1.`,tex`p_i=d_i/n_i`,tex`\bar p`,tex`\sqrt{\bar p(1-\bar p)/n_i}`],
 [tex`For sample size $n_i$ and rejection count $d_i$, $\bar p=\sum_i d_i/\sum_i n_i$. Cap the upper limit at $n_i$.`,tex`d_i`,tex`n_i\bar p`,tex`\sqrt{n_i\bar p(1-\bar p)}`],
 [tex`Count defects $c_i$ in each of $m$ equal inspection areas. Let $\bar c=\sum_i c_i/m$.`,tex`c_i`,tex`\bar c`,tex`\sqrt{\bar c}`],
 [tex`For defects $c_i$ and exposure $n_i$, let $\bar u=\sum_i c_i/\sum_i n_i$.`,tex`u_i=c_i/n_i`,tex`\bar u`,tex`\sqrt{\bar u/n_i}`]
])formulas.push([definition,['Plotted value',value],['Center line',tex`CL_i=`+center],['Standard deviation',tex`\sigma_i=`+sd],['Control limits',tex`LCL_i=\max(0,CL_i-3\sigma_i),\quad UCL_i=CL_i+3\sigma_i`]])

formulas.push([tex`Let $L$ and $U$ denote the lower and upper specification limits, $T$ the target and $N$ the number of readings. Use $\hat\sigma_w$ for within variation and $s$ for overall variation. For each model set $Z_L=(\bar Y-L)/\sigma$ and $Z_U=(U-\bar Y)/\sigma$.`,
 ['Within estimate by subgroup size',tex`\hat\sigma_w=\begin{cases}\overline{MR}/d_2(2)& n=1\\\bar R/d_2(n)&2\le n\le8\\\bar S/c_4(n)&n\ge9\end{cases}`],
 ['Overall standard deviation',tex`s=\sqrt{\frac{\sum_i(Y_i-\bar Y)^2}{N-1}}`],
 ['Potential capability',tex`C_p=\frac{U-L}{6\hat\sigma_w},\quad C_{pk}=\frac{\min(\bar Y-L,U-\bar Y)}{3\hat\sigma_w}`],
 ['Overall capability',tex`P_p=\frac{U-L}{6s},\quad P_{pk}=\frac{\min(\bar Y-L,U-\bar Y)}{3s}`],
 ['Target-adjusted capability',tex`C_{pm}=\frac{\min(T-L,U-T)}{3\sqrt{N^{-1}\sum_i(Y_i-T)^2}}`],
 ['Expected nonconformance',tex`p=\Phi(-Z_L)+\Phi(-Z_U),\qquad \mathrm{PPM}=10^6p`],
 ['Sigma levels',tex`Z_{\rm nearest}=\min(Z_L,Z_U),\qquad Z_{\rm Bench}=-\Phi^{-1}(p)`]])

formulas.push(
 [tex`Let $F$ be the fitted cumulative distribution function, $\Phi$ the standard normal CDF, and $L,U$ the specification limits. Minitab’s Z-score method maps both limits to normal quantiles.`,
 ['Normal scores',tex`z_L=\Phi^{-1}(F(L)),\quad z_U=\Phi^{-1}(F(U))`],
 ['Overall capability',tex`P_p=\frac{z_U-z_L}{6},\quad P_{pk}=\frac{\min(-z_L,z_U)}{3}`],
 ['Expected parts per million',tex`10^6[F(L)+1-F(U)]`]],
 [tex`Fit each candidate to the same $n$ readings by maximum likelihood. Here $k=2$ is the parameter count. $Y_{(i)}$ denotes the ordered response.`,
 ['Log likelihood',tex`\ell(\theta)=\sum_i\ln f(Y_i;\theta)`],
 ['Akaike information criterion',tex`\mathrm{AIC}=2k-2\ell(\hat\theta)`],
 ['Anderson–Darling statistic',tex`A^2=-n-\frac1n\sum_{i=1}^n(2i-1)\left[\ln F(Y_{(i)})+\ln(1-F(Y_{(n+1-i)}))\right]`]],
 [tex`Use positive individual readings in time order. $G$ is their geometric mean. Compare the standardized series $Z$ across powers. The worksheet export uses the unstandardized series $W$.`,
 ['Transformation',tex`W_i=\begin{cases}Y_i^\lambda&\lambda\ne0\\\ln Y_i&\lambda=0\end{cases}`],
 ['Standardized values',tex`Z_i=\begin{cases}(Y_i^\lambda-1)/(\lambda G^{\lambda-1})&\lambda\ne0\\G\ln Y_i&\lambda=0\end{cases}`],
 ['Optimal power',tex`\hat\lambda=\arg\min_{-5\le\lambda\le5}\frac{\sum_{i=2}^n|Z_i-Z_{i-1}|}{(n-1)d_2(2)}`]],
 formulas[34])

formulas.push(
 [tex`For $a$ parts, $b$ operators and $r$ repeats let $MS_P,MS_O,MS_{PO},MS_E$ denote the analysis of variance mean squares. When the interaction p-value is at least 0.05, pool interaction and error sums of squares and degrees of freedom. Use the pooled error mean square for both $MS_E$ and $MS_{PO}$ below. Set negative component estimates to zero.`,
 ['Repeatability and interaction',tex`\hat\sigma_E^2=MS_E,\quad \hat\sigma_{PO}^2=(MS_{PO}-MS_E)/r`],
 ['Operator and part',tex`\hat\sigma_O^2=\frac{MS_O-MS_{PO}}{ar},\quad \hat\sigma_P^2=\frac{MS_P-MS_{PO}}{br}`],
 ['Total gage variation',tex`\sigma_{GRR}=\sqrt{\sigma_E^2+\sigma_O^2+\sigma_{PO}^2}`],
 ['Distinct categories',tex`ndc=\max\left(1,\left\lfloor1.41\frac{\sigma_P}{\sigma_{GRR}}\right\rfloor\right)`]],
 [tex`Let $R$ be the certified reference, $s$ the sample standard deviation and $T=USL-LSL$ the full tolerance. The study allocates 20% of tolerance to the gage and uses six standard deviations.`,
 ['Bias and test statistic',tex`B=\bar Y-R,\quad t=\frac{B}{s/\sqrt n},\quad \nu=n-1`],
 ['Precision',tex`C_g=\frac{0.20T}{6s}`],
 ['Precision and bias',tex`C_{gk}=\frac{0.10T-|B|}{3s}`]],
 [tex`Let $X_i$ be the certified reference, $Y_i$ the reading and $V$ the historical process variation. Test $H_0:\beta_1=0$ with $n-2$ degrees of freedom.`,
 ['Bias regression',tex`B_i=Y_i-X_i=\beta_0+\beta_1 X_i+\varepsilon_i`],
 ['Slope',tex`b_1=\frac{\sum_i(X_i-\bar X)(B_i-\bar B)}{\sum_i(X_i-\bar X)^2}`],
 ['Linearity',tex`L=|b_1|V,\qquad \%L=100|b_1|`]],
 formulas[27])

formulas.push(
 [tex`With $a$ batches per operator and $r$ replicates per batch, let $MS_O$, $MS_{P(O)}$ and $MS_E$ be the operator, nested batch and repeatability mean squares. Truncate negative component estimates at zero.`,
 ['Operator and batch tests',tex`F_O=\frac{MS_O}{MS_{P(O)}},\qquad F_{P(O)}=\frac{MS_{P(O)}}{MS_E}`],
 ['Repeat and batch variation',tex`\hat\sigma_E^2=MS_E,\quad\hat\sigma_{P(O)}^2=\frac{MS_{P(O)}-MS_E}{r}`],
 ['Operator variation',tex`\hat\sigma_O^2=\frac{MS_O-MS_{P(O)}}{ar}`],
 ['Gage variation',tex`\sigma_{GRR}=\sqrt{\sigma_E^2+\sigma_O^2}`]],
 [tex`For $N$ samples and $r$ ratings per sample, $n_{ij}$ counts ratings in category $j$ on sample $i$. Let $p_j$ be the overall fraction of ratings in category $j$. For comparison to a standard, compute kappa separately for each trial against the reference and average the trial kappas.`,
 ['Exact agreement',tex`100\frac{\text{matched samples}}{\text{inspected samples}}\%`],
 ['Pairwise agreement',tex`\bar P=\frac{\sum_i\sum_j n_{ij}(n_{ij}-1)}{Nr(r-1)}`],
 ['Fleiss’ kappa',tex`P_e=\sum_j p_j^2,\qquad \kappa=\frac{\bar P-P_e}{1-P_e}`]])

formulas.push(
 [tex`Let $d_i$ count defective tubes among $n_i$ inspected in lot $i$.`,
 ['Pooled fraction',tex`\bar p=\frac{\sum_i d_i}{\sum_i n_i}`],
 ['Percent defective',tex`100\bar p\%`],
 ['Parts per million',tex`\mathrm{PPM}=10^6\bar p`],
 ['Benchmark Z',tex`Z_{\mathrm{bench}}=\Phi^{-1}(1-\bar p)`]],
 [tex`Let $c_i$ count defects in $n_i$ metres of weld in lot $i$.`,
 ['Lot rate',tex`u_i=\frac{c_i}{n_i}`],
 ['Defects per unit',tex`\bar u=\frac{\sum_i c_i}{\sum_i n_i}`],
 ['Expected count over length L',tex`E[C]=L\bar u`]])

for(const bin of [true,false])formulas.push([
 tex`For sample $i$, let $r_i$ be its observed rate, $n_i$ its size and $\bar r$ the pooled rate.`,
 ['Standard error',bin?tex`s_i=\sqrt{\frac{\bar p(1-\bar p)}{n_i}}`:tex`s_i=\sqrt{\frac{\bar u}{n_i}}`],
 ['Standardized rate',tex`z_i=\frac{r_i-\bar r}{s_i}`],
 ['Sigma Z',tex`\hat\sigma_Z=\frac{\overline{MR}_Z}{1.128},\quad MR_{Z,i}=|z_i-z_{i-1}|`],
 ['Limits before clipping',tex`\bar r\pm3\hat\sigma_Z s_i`]])
